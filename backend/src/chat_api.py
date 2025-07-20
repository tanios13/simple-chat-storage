from fastapi import FastAPI
from pydantic import BaseModel
from llm_service import LLMService
from vector_service import VectorService

class StoreRequest(BaseModel):
    text: str

class GetRequest(BaseModel):
    query: str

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
                # 1. Analyze with LLM
                prepared_text = self.llm.prepare_text(request.text)
                
                # 2. Get embedding
                embedding = self.llm.get_embedding(prepared_text)
                
                # 3. Store in vector DB
                self.vector_db.store(prepared_text, embedding)
                
                return {
                    "success": True,
                    "message": f"'{prepared_text}' stored successfully"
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
                # 1. Get query embedding
                query_embedding = self.llm.get_embedding(request.query)
                
                # 2. Search vector DB
                results = self.vector_db.search(query_embedding)

                # 3. Format results
                formatted_results = self.llm.format_results(request.query, results)
                
                return {
                    "query": request.query,
                    "message": formatted_results,
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": "Couldn't find your answer: " + str(e)
                }
        
        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}