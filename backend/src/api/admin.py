import os

from fastapi import APIRouter, Depends, HTTPException
from passlib.context import CryptContext
from pydantic import BaseModel

from src.api.auth import get_current_user
from src.database.manager import DatabaseManager

router = APIRouter(prefix="/admin", tags=["admin"])

# Simple admin setup
db = DatabaseManager(os.getenv("USERS_DB_FILE"))
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class ResetPasswordRequest(BaseModel):
    user_id: str
    new_password: str


def check_admin(user=Depends(get_current_user)):
    """Simple admin check"""
    if not user.get("is_admin", False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@router.get("/users")
async def list_users(admin_user=Depends(check_admin)):
    """List all users"""
    return {"users": db.get_all_users()}


@router.post("/reset-password")
async def reset_password(
    request: ResetPasswordRequest, admin_user=Depends(check_admin)
):
    """Reset user password"""
    user = db.get_user_by_id(request.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    hashed_password = pwd_context.hash(request.new_password)
    db.update_password(request.user_id, hashed_password)
    return {"message": f"Password reset for {user['email']}"}


@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin_user=Depends(check_admin)):
    """Delete user"""
    user = db.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    db.delete_user(user_id)
    return {"message": f"Deleted user {user['email']}"}
