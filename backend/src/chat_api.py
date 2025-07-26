from fastapi import FastAPI
from pydantic import BaseModel
from src.services.llm_service import LLMService
from src.services.vector_service import VectorService

class StoreRequest(BaseModel):
    text: str

class GetRequest(BaseModel):
    query: str

class ModifyRequest(BaseModel):
    id: str
    message: str

class ChatAPI:
    def __init__(self):
        self.app = FastAPI(title="Simple Chat API")
        self.llm = LLMService()
        self.vector_db = VectorService()
        self._setup_routes()
    
    def _setup_routes(self):
        @self.app.post("/store")
        async def store_data(request: StoreRequest):
            """Store text: LLM analyze -> embed -> vector DB"""
            try:
                #prepared_text = self.llm.prepare_text(request.text)
                embedding = self.llm.get_embedding(request.text)
                self.vector_db.store(request.text, embedding)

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
        async def get_data(request: GetRequest):
            """Get data: embed query -> vector search"""
            try:
                #prepared_query = self.llm.prepare_text(request.query)

                # 1. Get query embedding
                query_embedding = self.llm.get_embedding(request.query)
                
                # 2. Search vector DB
                results = self.vector_db.search(query_embedding)

                # 3. Extract just the content strings from the result objects
                content_list = []
                if results:
                    for result in results:
                        if isinstance(result, dict) and 'content' in result:
                            content_list.append(result['content'])
                        elif isinstance(result, str):
                            content_list.append(result)
                
                # 4. Format results using LLM
                #content_list = self.llm.format_results(request.query, content_list)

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
        async def modify_data(request: ModifyRequest):
            """Modify stored data by ID"""
            try:
                # Use the vector_db modify method
                self.vector_db.modify(request.message, request.id)

                return {
                    "success": True,
                    "message": f"Data with ID {request.id} has been modified.",
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": str(e)
                }
        
        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}