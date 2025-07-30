from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from src.services.vector_service import VectorService
from passlib.context import CryptContext
import jwt
import time

SECRET_KEY = "your-secret-key"  # Change this in production
ALGORITHM = "HS256"

# In-memory user store for demo purposes
users_db = {}

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

class User(BaseModel):
    email: str
    hashed_password: str
    provider: str = "local"  # 'local', 'google', 'apple'
    user_id: str

class Token(BaseModel):
    access_token: str
    token_type: str

class StoreRequest(BaseModel):
    text: str

class GetRequest(BaseModel):
    query: str

class ModifyRequest(BaseModel):
    id: str
    message: str

class SignupRequest(BaseModel):
    email: str
    password: str

class API:
    def __init__(self):
        self.app = FastAPI(title="Simple Chat API")
        self.vector_db = VectorService()
        self._setup_routes()
    
    def _setup_routes(self):

        #---------------------------------------USER AUTHENTICATION---------------------------------------
        
        @self.app.post("/signup")
        async def signup(request: SignupRequest):
            if request.email in users_db:
                raise HTTPException(status_code=400, detail="Email already registered")
            import uuid
            user_id = str(uuid.uuid4())
            hashed_password = pwd_context.hash(request.password)
            users_db[request.email] = User(email=request.email, hashed_password=hashed_password, provider="local", user_id=user_id)
            return {"success": True, "message": "User registered"}

        @self.app.post("/login", response_model=Token)
        async def login(form_data: OAuth2PasswordRequestForm = Depends()):
            user = users_db.get(form_data.username)
            if not user:
                raise HTTPException(status_code=401, detail="Invalid credentials")
            if user.provider != "local":
                raise HTTPException(status_code=403, detail=f"Please log in using {user.provider} authentication.")
            if not pwd_context.verify(form_data.password, user.hashed_password):
                raise HTTPException(status_code=401, detail="Invalid credentials")
            payload = {
                "sub": user.email,
                "uid": user.user_id,
                "exp": time.time() + 3600
            }
            token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
            return {"access_token": token, "token_type": "bearer"}

        def get_current_user(token: str = Depends(oauth2_scheme)):
            try:
                payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                email = payload.get("sub")
                user_id = payload.get("uid")
                user = users_db.get(email)
                if user is None:
                    raise HTTPException(status_code=401, detail="User not found")
                # Attach user_id to user object for downstream use
                user.user_id = user_id
                return user
            except jwt.ExpiredSignatureError:
                raise HTTPException(status_code=401, detail="Token expired")
            except Exception:
                raise HTTPException(status_code=401, detail="Invalid token")

        #---------------------------------------VECTOR DB ROUTES---------------------------------------

        @self.app.post("/store")
        async def store_data(request: StoreRequest, user: User = Depends(get_current_user)):
            """Store text: LLM analyze -> embed -> vector DB"""
            try:
                # Check if user has reached the 20-note limit
                current_count = self.vector_db.count_documents(user.user_id)
                if current_count >= 20:
                    return {
                        "success": False,
                        "message": "You have reached the maximum limit of 20 notes. Please delete some notes before adding new ones."
                    }

                _, enhanced_content = self.vector_db.store(request.text, user.user_id)
                return {
                    "success": True,
                    "message": enhanced_content,
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": str(e)
                }
        
        @self.app.post("/get")
        async def get_data(request: GetRequest, user: User = Depends(get_current_user)):
            """Get data: embed query -> vector search"""
            try:
                results = self.vector_db.search(request.query, user.user_id)

                entries = []
                if results:
                    for result in results:
                        entries.append({
                            'id': result['id'],
                            'content': result['content']
                        })

                return {
                    "success": True,
                    "query": request.query,
                    "message": entries if entries else [{"id": None, "content": "No relevant information found."}],
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": "Couldn't find your answer: " + str(e)
                }
        
        @self.app.post("/modify")
        async def modify_data(request: ModifyRequest, user: User = Depends(get_current_user)):
            """Modify stored data by ID"""
            try:
                self.vector_db.modify(request.message, user.user_id, request.id)
                return {
                    "success": True,
                    "message": f"Data with ID {request.id} has been modified.",
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": str(e)
                }
            
        @self.app.post("/delete")
        async def delete_data(request: ModifyRequest, user: User = Depends(get_current_user)):
            """Delete stored data by ID"""
            try:
                self.vector_db.delete(user.user_id, request.id)
                return {
                    "success": True,
                    "message": f"Data with ID {request.id} has been deleted.",
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": str(e)
                }
        
        @self.app.post("/list")
        async def list_data(user: User = Depends(get_current_user)):
            """List all stored notes for the user"""
            try:
                documents = self.vector_db.get_all_documents(user.user_id)
                return {
                    "success": True,
                    "message": documents,
                    "count": len(documents)
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": str(e)
                }

        #---------------------------------------STATUS ROUTE---------------------------------------
        
        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}