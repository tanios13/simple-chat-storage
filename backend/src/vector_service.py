import chromadb
from datetime import datetime
from typing import List, Dict
import uuid

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(name="chat_data")
    
    def store(self, content: str, embedding: List[float]) -> str:
        """Store text with its embedding in vector database."""
        doc_id = str(uuid.uuid4())
        
        self.collection.add(
            embeddings=[embedding],
            documents=[content],
            ids=[doc_id]
        )
        
        return doc_id
    
    def search(self, query_embedding: List[float], limit: int = 5) -> List[str]:
        """Search for similar content using vector similarity."""
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            include=["documents", "distances"]
        )
        
        # Return list of content strings, ordered by similarity (highest first)
        if results['documents'] and results['documents'][0]:
            return results['documents'][0]  # List of most similar content strings
        
        return []  # Return empty list if no results