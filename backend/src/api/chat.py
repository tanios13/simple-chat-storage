import logging
import os

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from src.api.auth import get_current_user
from src.services.vector_service import VectorService

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Router
router = APIRouter(prefix="/chat", tags=["chat"])

# Global instances
vector_db = VectorService()

# ----------------------------------------------MODELS---------------------------------------------------------------


class StoreRequest(BaseModel):
    text: str


class GetRequest(BaseModel):
    query: str


class ModifyRequest(BaseModel):
    id: str
    message: str


# ----------------------------------------------ROUTER METHODS------------------------------------------------------


# Router methods
@router.post("/store")
async def store_data(request: StoreRequest, user: dict = Depends(get_current_user)):
    """Store text: LLM analyze -> embed -> vector DB"""
    user_id = user["user_id"]
    try:
        # Check if user has reached the 20-note limit
        current_count = vector_db.count_documents(user_id)
        if current_count >= int(os.getenv("MAX_NOTES_PER_USER", 20)):
            return {
                "success": False,
                "message": f"You have reached the maximum limit of {os.getenv('MAX_NOTES_PER_USER', 20)} notes. Please delete some notes before adding new ones.",
            }

        _, enhanced_content = vector_db.store(content=request.text, user_id=user_id)
        logger.info(f"Stored new note for user {user_id}.")
        return {"success": True, "message": enhanced_content}
    except HTTPException as e:
        raise e
    except Exception as e:
        logger.exception(f"Error storing data for user {user_id}: {e}")
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred while storing your note.",
        )


@router.post("/get")
async def get_data(request: GetRequest, user: dict = Depends(get_current_user)):
    """Get data: embed query -> vector search"""
    user_id = user["user_id"]
    try:
        results = vector_db.search(query=request.query, user_id=user_id)
        entries = (
            [{"id": r["id"], "content": r["content"]} for r in results]
            if results
            else []
        )

        logger.info(
            f"User {user_id} searched for '{request.query}'. Found {len(entries)} results."
        )
        return {
            "success": True,
            "query": request.query,
            "message": entries,
        }
    except Exception as e:
        logger.exception(f"Error searching data for user {user_id}: {e}")
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred while searching for your note.",
        )


@router.post("/modify")
async def modify_data(request: ModifyRequest, user: dict = Depends(get_current_user)):
    """Modify stored data by ID"""
    user_id = user["user_id"]
    try:
        vector_db.modify(content=request.message, user_id=user_id, doc_id=request.id)
        logger.info(f"User {user_id} modified note {request.id}.")
        return {
            "success": True,
            "message": f"Note with ID {request.id} has been modified.",
        }
    except Exception as e:
        logger.exception(
            f"Error modifying data for user {user_id}, note {request.id}: {e}"
        )
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred while modifying your note.",
        )


@router.post("/delete")
async def delete_data(request: ModifyRequest, user: dict = Depends(get_current_user)):
    """Delete stored data by ID"""
    user_id = user["user_id"]
    try:
        vector_db.delete(user_id=user_id, doc_id=request.id)
        logger.info(f"User {user_id} deleted note {request.id}.")
        return {
            "success": True,
            "message": f"Note with ID {request.id} has been deleted.",
        }
    except Exception as e:
        logger.exception(
            f"Error deleting data for user {user_id}, note {request.id}: {e}"
        )
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred while deleting your note.",
        )


@router.post("/list")
async def list_data(user: dict = Depends(get_current_user)):
    """List all stored notes for the user"""
    user_id = user["user_id"]
    try:
        documents = vector_db.get_all_documents(user_id)
        logger.info(f"User {user_id} listed all notes. Count: {len(documents)}.")
        return {"success": True, "message": documents, "count": len(documents)}
    except Exception as e:
        logger.exception(f"Error listing data for user {user_id}: {e}")
        raise HTTPException(
            status_code=500,
            detail="An internal server error occurred while listing your notes.",
        )
