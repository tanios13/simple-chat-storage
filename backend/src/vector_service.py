import chromadb
from datetime import datetime
from typing import List, Dict
import uuid

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(name="chat_data")
    
    def store(self, content: str, embedding: List[float], category: str) -> str:
        doc_id = str(uuid.uuid4())
        collection_name = f"chat_data_{category}"
        collection = self.client.get_or_create_collection(name=collection_name)
        
        collection.add(
            embeddings=[embedding],
            documents=[content],
            metadatas=[{"category": category}],
            ids=[doc_id]
        )
        return doc_id
    
    def search(self, query_embedding: List[float], category: str, limit: int = None, min_similarity: float = None) -> List[Dict]:
        """Search in category, filter by either limit OR similarity score"""
        results = []
        
        try:
            collection = self._get_collection(category)
            
            # Get many results to filter properly
            search_results = collection.query(
                query_embeddings=[query_embedding],
                n_results=100,  # Get lots to filter from
                include=["documents", "distances", "metadatas"]
            )
            
            if search_results['documents'] and search_results['documents'][0]:
                for i, doc in enumerate(search_results['documents'][0]):
                    distance = search_results['distances'][0][i]
                    similarity = 1 - distance
                    
                    results.append({
                        "content": doc,
                        "category": category,
                        "similarity": similarity
                    })
        except:
            return []
        
        # Sort by similarity (highest first)
        results.sort(key=lambda x: x['similarity'], reverse=True)
        
        # Filter based on what user provided
        if min_similarity is not None:
            # Filter by similarity threshold
            results = [r for r in results if r['similarity'] >= min_similarity]
        elif limit is not None:
            # Filter by limit
            results = results[:limit]
        else:
            # Default: top 5 results
            results = results[:5]
        
        return results