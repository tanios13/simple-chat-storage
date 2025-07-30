from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from src.services.vector_service import VectorService
from typing import Optional
from passlib.context import CryptContext
import jwt
import time
import requests
from jwt import PyJWKClient

SECRET_KEY = "your-secret-key"  # Change this in production
ALGORITHM = "HS256"

# In-memory user store for demo purposes
users_db = {}

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

class User(BaseModel):
    email: str
    hashed_password: str
    name: Optional[str] = None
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
    name: Optional[str] = None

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
            users_db[request.email] = User(email=request.email, hashed_password=hashed_password, name=request.name, provider="local", user_id=user_id)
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

        @self.app.post("/auth/google", response_model=Token)
        async def google_auth(token: str):
            """Authenticate user with Google OAuth token"""
            google_url = f"https://oauth2.googleapis.com/tokeninfo?id_token={token}"
            try:
                resp = requests.get(google_url, timeout=5)
                if resp.status_code != 200:
                    raise HTTPException(status_code=401, detail="Invalid Google token")
                data = resp.json()
                email = data.get("email")
                name = data.get("name", "Google User")
                audience = data.get("aud")
                issuer = data.get("iss")
                expected_audience = "YOUR_GOOGLE_CLIENT_ID"
                expected_issuer = "accounts.google.com"
                if audience != expected_audience or issuer not in [expected_issuer, "https://accounts.google.com"]:
                    raise HTTPException(status_code=401, detail="Google token audience/issuer mismatch")
                if not email:
                    raise HTTPException(status_code=401, detail="Google token missing email")
                # Register user if not exists
                import uuid
                if email not in users_db:
                    user_id = str(uuid.uuid4())
                    users_db[email] = User(email=email, hashed_password="", name=name, provider="google", user_id=user_id)
                elif users_db[email].provider != "google":
                    raise HTTPException(status_code=403, detail="Email already registered with a different provider.")
                payload = {
                    "sub": email,
                    "uid": users_db[email].user_id,
                    "exp": time.time() + 3600
                }
                app_token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
                return {"access_token": app_token, "token_type": "bearer"}
            except requests.RequestException:
                raise HTTPException(status_code=503, detail="Google verification service unavailable")
            except Exception:
                raise HTTPException(status_code=401, detail="Invalid Google token")

        @self.app.post("/auth/apple", response_model=Token)
        async def apple_auth(token: str):
            """Authenticate user with Apple OAuth token"""
            try:
                jwk_client = PyJWKClient("https://appleid.apple.com/auth/keys")
                signing_key = jwk_client.get_signing_key_from_jwt(token)
                expected_audience = "YOUR_APPLE_CLIENT_ID"
                data = jwt.decode(token, signing_key.key, algorithms=["RS256"], audience=expected_audience, options={"verify_exp": True})
                email = data.get("email")
                name = data.get("name", "Apple User")
                if not email:
                    raise HTTPException(status_code=401, detail="Apple token missing email")
                import uuid
                if email not in users_db:
                    user_id = str(uuid.uuid4())
                    users_db[email] = User(email=email, hashed_password="", name=name, provider="apple", user_id=user_id)
                elif users_db[email].provider != "apple":
                    raise HTTPException(status_code=403, detail="Email already registered with a different provider.")
                payload = {
                    "sub": email,
                    "uid": users_db[email].user_id,
                    "exp": time.time() + 3600
                }
                app_token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
                return {"access_token": app_token, "token_type": "bearer"}
            except requests.RequestException:
                raise HTTPException(status_code=503, detail="Apple verification service unavailable")
            except Exception:
                raise HTTPException(status_code=401, detail="Invalid Apple token")

        #---------------------------------------VECTOR DB ROUTES---------------------------------------

        @self.app.post("/store")
        async def store_data(request: StoreRequest, user: User = Depends(get_current_user)):
            """Store text: LLM analyze -> embed -> vector DB"""
            try:
                self.vector_db.store(request.text, user.user_id)
                return {
                    "success": True,
                    "message": request.text,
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
                print(f"Found {len(results)} results for query: {request.query}")

                content_list = []
                if results:
                    for result in results:
                        if isinstance(result, dict) and 'content' in result:
                            content_list.append(result['content'])
                        elif isinstance(result, str):
                            content_list.append(result)

                print(f"Found {len(content_list)} results for query: {request.query}")
                return {
                    "success": True,
                    "query": request.query,
                    "message": content_list if content_list else ["No relevant information found."],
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

        #---------------------------------------STATUS ROUTE---------------------------------------
        
        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}