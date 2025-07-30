from fastapi import APIRouter, Depends
from pydantic import BaseModel
from src.services.vector_service import VectorService
from src.api.auth import get_current_user, User

# Models
class StoreRequest(BaseModel):
    text: str

class GetRequest(BaseModel):
    query: str

class ModifyRequest(BaseModel):
    id: str
    message: str

# Router
router = APIRouter(prefix="/chat", tags=["chat"])

# Service instance
vector_db = VectorService()

@router.post("/store")
async def store_data(request: StoreRequest, user: User = Depends(get_current_user)):
    """Store text: LLM analyze -> embed -> vector DB"""
    try:
        # Check if user has reached the 20-note limit
        current_count = vector_db.count_documents(user.user_id)
        if current_count >= 20:
            return {
                "success": False,
                "message": "You have reached the maximum limit of 20 notes. Please delete some notes before adding new ones."
            }

        _, enhanced_content = vector_db.store(
            content=request.text, 
            user_id=user.user_id
        )
        return {
            "success": True,
            "message": enhanced_content
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

@router.post("/get")
async def get_data(request: GetRequest, user: User = Depends(get_current_user)):
    """Get data: embed query -> vector search"""
    try:
        results = vector_db.search(
            query=request.query, 
            user_id=user.user_id
        )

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

@router.post("/modify")
async def modify_data(request: ModifyRequest, user: User = Depends(get_current_user)):
    """Modify stored data by ID"""
    try:
        vector_db.modify(
            content=request.message, 
            user_id=user.user_id, 
            doc_id=request.id
        )
        return {
            "success": True,
            "message": f"Data with ID {request.id} has been modified.",
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

@router.post("/delete")
async def delete_data(request: ModifyRequest, user: User = Depends(get_current_user)):
    """Delete stored data by ID"""
    try:
        vector_db.delete(
            user_id=user.user_id, 
            doc_id=request.id
        )
        
        return {
            "success": True,
            "message": f"Data with ID {request.id} has been deleted.",
        }
    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }

@router.post("/list")
async def list_data(user: User = Depends(get_current_user)):
    """List all stored notes for the user"""
    try:
        documents = vector_db.get_all_documents(user.user_id)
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