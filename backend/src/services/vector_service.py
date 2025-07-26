import chromadb
from typing import List, Dict
import uuid
from typing import List, Dict
import numpy as np

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./data/chroma_db")
        self.collection = self.client.get_or_create_collection(name="simple_chat_data")

    def _normalize(self, vec: np.ndarray) -> np.ndarray:
        return vec / np.linalg.norm(vec)
    
    def store(self, content: str, embedding: List[float]) -> str:
        """
        Store content without categories - simple storage
        """
        # Normalize the embedding before storing
        normalized_embedding = self._normalize(np.array(embedding)).tolist()

        doc_id = str(uuid.uuid4())
        
        self.collection.add(
            embeddings=[normalized_embedding],
            documents=[content],
            metadatas=[{"id": doc_id}],
            ids=[doc_id]
        )
        
        return doc_id

    def search(self, query_embedding: List[float], limit: int = 3) -> List[Dict]:
        """
        Simple search without categories
        """       
        # Normalize the query embedding
        normalized_query_embedding = self._normalize(np.array(query_embedding)).tolist()

        # Get search results
        search_results = self.collection.query(
            query_embeddings=[normalized_query_embedding],
            n_results=limit,
            include=["documents", "distances", "metadatas"]
        )

        filtered_results = []
        
        if search_results['documents'] and search_results['documents'][0]:
            for i, doc in enumerate(search_results['documents'][0]):
                distance = search_results['distances'][0][i]
                similarity = 1 - distance  # Convert distance to similarity
                
                filtered_results.append({
                    "content": doc,
                    "similarity": similarity,
                    "id": search_results['metadatas'][0][i].get('id', 'unknown')
                })
        
        # Sort by similarity (highest first)
        filtered_results.sort(key=lambda x: x['similarity'], reverse=True)
        
        # Apply the final limit after filtering
        return filtered_results[:limit]    

    def clear_all(self):
        """
        Clear all stored data (useful for testing)
        """
        self.client.delete_collection(name="simple_chat_data")
        self.collection = self.client.get_or_create_collection(name="simple_chat_data")