import os
import time
import uuid
from typing import Any, Dict, Optional

import jwt
from passlib.context import CryptContext

from src.database.manager import DatabaseManager


class AuthenticationService:
    """Production-ready authentication service with SQLite backend"""

    def __init__(self):
        self.db = DatabaseManager(os.getenv("USERS_DB_FILE"))
        self.pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        self.secret_key = os.getenv("SECRET_KEY")
        self.algorithm = "HS256"
        self.token_expire_hours = int(os.getenv("TOKEN_EXPIRE_HOURS", "24"))
        self.max_login_attempts = int(os.getenv("MAX_LOGIN_ATTEMPTS", "5"))
        self.lockout_minutes = int(os.getenv("LOCKOUT_MINUTES", "15"))

    def register_user(self, email: str, password: str, **kwargs) -> Dict[str, Any]:
        """Register a new user"""
        # Check if user already exists
        if self.db.get_user_by_email(email):
            return {"success": False, "message": "Email already registered"}

        # Create user data
        user_data = {
            "user_id": str(uuid.uuid4()),
            "email": email.lower(),
            "hashed_password": self._hash_password(password),
            "provider": "local",
            **kwargs,
        }

        # Save to database
        if self.db.create_user(user_data):
            return {"success": True, "message": "User registered successfully"}
        else:
            return {"success": False, "message": "Failed to create user"}

    def login_user(
        self, email: str, password: str, ip_address: str = None
    ) -> Dict[str, Any]:
        """Authenticate user and return token"""
        email = email.lower()

        # Check for account lockout
        if self._is_account_locked(email):
            self.db.log_login_attempt(email, False, ip_address, "Account locked")
            return {
                "success": False,
                "message": f"Account locked due to too many failed attempts. Try again in {self.lockout_minutes} minutes.",
            }

        # Get user from database
        user = self.db.get_user_by_email(email)
        if not user:
            self.db.log_login_attempt(email, False, ip_address, "User not found")
            return {"success": False, "message": "Invalid credentials"}

        # Check provider
        if user["provider"] != "local":
            self.db.log_login_attempt(email, False, ip_address, "Wrong provider")
            return {
                "success": False,
                "message": f"Please log in using {user['provider']} authentication.",
            }

        # Verify password
        if not self._verify_password(password, user["hashed_password"]):
            self.db.log_login_attempt(email, False, ip_address, "Invalid password")
            return {"success": False, "message": "Invalid credentials"}

        # Successful login
        self.db.log_login_attempt(email, True, ip_address)
        self.db.update_last_login(user["user_id"])

        token = self._create_access_token(user)

        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": {"user_id": user["user_id"], "email": user["email"]},
        }

    def get_current_user(self, token: str) -> Optional[Dict[str, Any]]:
        """Get current user from token"""
        return self._verify_token(token)

    # ---------------------------------------------------HELPER METHODS------------------------------------------------------

    def _hash_password(self, password: str) -> str:
        """Hash a password"""
        return self.pwd_context.hash(password)

    def _verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash"""
        return self.pwd_context.verify(plain_password, hashed_password)

    def _create_access_token(self, user_data: Dict[str, Any]) -> str:
        """Create JWT access token"""
        payload = {
            "sub": user_data["email"],
            "uid": user_data["user_id"],
            "exp": time.time() + (self.token_expire_hours * 3600),
        }
        return jwt.encode(payload, self.secret_key, algorithm=self.algorithm)

    def _verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify JWT token and return user data"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            email = payload.get("sub")
            user_id = payload.get("uid")

            if not email or not user_id:
                return None

            # Get fresh user data from database
            user = self.db.get_user_by_email(email)
            if not user:
                return None

            return user
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None

    def _is_account_locked(self, email: str) -> bool:
        """Check if account is locked due to failed login attempts"""
        failed_attempts = self.db.get_failed_login_attempts(email, self.lockout_minutes)
        return failed_attempts >= self.max_login_attempts
