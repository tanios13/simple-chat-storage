import time
import uuid

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from passlib.context import CryptContext
from pydantic import BaseModel

# Configuration
SECRET_KEY = "your-secret-key"  # Change this in production
ALGORITHM = "HS256"

# Global instances
users_db = {}
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# Models
class User(BaseModel):
    email: str
    hashed_password: str
    provider: str = "local"
    user_id: str


class Token(BaseModel):
    access_token: str
    token_type: str


class SignupRequest(BaseModel):
    email: str
    password: str


# Router
router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/signup")
async def signup(request: SignupRequest):
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_id = str(uuid.uuid4())
    hashed_password = pwd_context.hash(request.password)
    users_db[request.email] = User(
        email=request.email,
        hashed_password=hashed_password,
        provider="local",
        user_id=user_id,
    )
    return {"success": True, "message": "User registered"}


@router.post("/login", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = users_db.get(form_data.username)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if user.provider != "local":
        raise HTTPException(
            status_code=403,
            detail=f"Please log in using {user.provider} authentication.",
        )
    if not pwd_context.verify(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    payload = {"sub": user.email, "uid": user.user_id, "exp": time.time() + 3600}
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
        user.user_id = user_id
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
