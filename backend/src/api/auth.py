import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel

from src.services.auth_service import AuthenticationService

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Router
router = APIRouter(prefix="/auth", tags=["authentication"])

# Global instances
auth_service = AuthenticationService()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


# ----------------------------------------------MODELS---------------------------------------------------------------


class SignupRequest(BaseModel):
    email: str
    password: str


class LoginRequest(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


# ----------------------------------------------ROUTER METHODS------------------------------------------------------


@router.post("/signup", status_code=201)
async def signup(request: SignupRequest):
    """
    Register a new user.
    - User sees: Clear messages for success or failure (e.g., email taken).
    - Manager sees: Logs for registration attempts and server errors.
    """
    try:
        result = auth_service.register_user(
            email=request.email, password=request.password
        )

        if not result["success"]:
            # Known failure (e.g., email already exists)
            logger.warning(f"Signup failed for {request.email}: {result['message']}")
            raise HTTPException(status_code=409, detail=result["message"])

        logger.info(f"User registered successfully: {request.email}")
        return {"success": True, "message": result["message"]}
    except HTTPException as e:
        # Re-raise exceptions you've already handled to send the response
        raise e
    except Exception:
        # Unexpected server error
        logger.exception(
            f"An unexpected error occurred during signup for {request.email}"
        )
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred during registration.",
        )


@router.post("/login", response_model=Token)
async def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Login user and return access token.
    - User sees: Clear messages for invalid credentials or account lockout.
    - Manager sees: Logs for login attempts, failures, and server errors.
    """
    client_ip = request.client.host if request.client else "unknown"
    try:
        result = auth_service.login_user(
            email=form_data.username, password=form_data.password, ip_address=client_ip
        )

        if not result["success"]:
            # Known failure (e.g., wrong password, account locked)
            logger.warning(
                f"Failed login attempt for {form_data.username} from IP {client_ip}: {result['message']}"
            )
            raise HTTPException(status_code=401, detail=result["message"])

        logger.info(
            f"User {form_data.username} logged in successfully from IP {client_ip}"
        )
        return {
            "access_token": result["access_token"],
            "token_type": result["token_type"],
        }
    except HTTPException as e:
        raise e
    except Exception:
        logger.exception(
            f"An unexpected error occurred during login for {form_data.username}"
        )
        raise HTTPException(
            status_code=500, detail="An internal server error occurred during login."
        )


async def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Dependency to get current user from token.
    - User sees: A standard "Invalid credentials" error if the token is bad.
    - Manager sees: Logs for token verification failures.
    """
    try:
        user = auth_service.get_current_user(token)
        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user
    except Exception as e:
        logger.error(f"Token validation error: {e}")
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
