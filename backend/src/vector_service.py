import chromadb
from typing import List, Dict
import uuid

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(name="chat_data")
    
    def store(self, content: str, embedding: List[float], categories: List[str]) -> List[str]:
        """
        Store content in multiple categories
        """
        doc_ids = []
        
        for category in categories:
            doc_id = str(uuid.uuid4())
            collection_name = f"chat_data_{category}"
            collection = self.client.get_or_create_collection(name=collection_name)
            
            collection.add(
                embeddings=[embedding],
                documents=[content],
                metadatas=[{"category": category}],
                ids=[doc_id]
            )
            doc_ids.append(doc_id)
            print(f"✅ Stored in category: {category}")
        
        return doc_ids
    
    import chromadb
from typing import List, Dict
import uuid

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(name="chat_data")
    
    def store(self, content: str, embedding: List[float], categories: List[str]) -> List[str]:
        """
        Store content in multiple categories
        """
        doc_ids = []
        
        for category in categories:
            doc_id = str(uuid.uuid4())
            collection_name = f"chat_data_{category}"
            collection = self.client.get_or_create_collection(name=collection_name)
            
            collection.add(
                embeddings=[embedding],
                documents=[content],
                metadatas=[{"category": category}],
                ids=[doc_id]
            )
            doc_ids.append(doc_id)
            print(f"✅ Stored in category: {category}")
        
        return doc_ids
    
    def search(self, query_embedding: List[float], categories: List[str], limit: int = None, min_similarity: float = None) -> List[Dict]:
        """
        Search in categories, filter by either limit OR similarity score
        """
        all_results = []
        
        for category in categories:
            try:
                collection_name = f"chat_data_{category}"
                collection = self.client.get_or_create_collection(name=collection_name)
                
                # Get many results to filter properly
                search_results = collection.query(
                    query_embeddings=[query_embedding],
                    n_results=50,
                    include=["documents", "distances", "metadatas"]
                )
                
                if search_results['documents'] and search_results['documents'][0]:
                    for i, doc in enumerate(search_results['documents'][0]):
                        distance = search_results['distances'][0][i]
                        similarity = 1 - distance
                        
                        all_results.append({
                            "content": doc,
                            "category": category,
                            "similarity": similarity
                        })
            except:
                continue
        
        # Sort by similarity and remove duplicates
        all_results.sort(key=lambda x: x['similarity'], reverse=True)
        
        # Remove duplicate content
        seen = set()
        unique_results = []
        for result in all_results:
            if result['content'] not in seen:
                seen.add(result['content'])
                unique_results.append(result)
        
        # Filter based on what user provided
        if min_similarity is not None:
            # Filter by similarity threshold
            results = [r for r in unique_results if r['similarity'] >= min_similarity]
        elif limit is not None:
            # Filter by limit
            results = unique_results[:limit]
        else:
            # Default: top 5 results
            results = unique_results[:5]
        
        return results