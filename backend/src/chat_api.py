from fastapi import FastAPI
from pydantic import BaseModel
from src.llm_service import LLMService
from src.vector_service import VectorService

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
                prepared_text, category = self.llm.prepare_text_with_category(request.text)
                embedding = self.llm.get_embedding(prepared_text)
                self.vector_db.store(prepared_text, embedding, category)
                category_name = self.llm.category_classifier.get_category_name(category)

                return {
                    "success": True,
                    "message": f"Stored in {category_name}",
                    "category": category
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
                prepared_query, category = self.llm.prepare_text_with_category(request.query)

                # 1. Get query embedding
                query_embedding = self.llm.get_embedding(prepared_query)
                
                # 2. Search vector DB
                results = self.vector_db.search(query_embedding, category)

                # 3. Format results
                #formatted_results = self.llm.format_results(request.query, results)
                
                return {
                    "query": request.query,
                    "message": results if results else ["No relevant information found."],
                }
            except Exception as e:
                return {
                    "success": False,
                    "message": "Couldn't find your answer: " + str(e)
                }
        
        @self.app.get("/")
        async def root():
            return {"message": "Simple Chat API with LLM + Vector Search"}