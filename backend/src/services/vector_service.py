import chromadb
from typing import List, Dict
import uuid
from typing import List, Dict
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class VectorService:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(name="simple_chat_data")
    
    def store(self, content: str, embedding: List[float]) -> str:
        """
        Store content without categories - simple storage
        """
        doc_id = str(uuid.uuid4())
        
        self.collection.add(
            embeddings=[embedding],
            documents=[content],
            metadatas=[{"id": doc_id}],
            ids=[doc_id]
        )
        
        return doc_id
    
    def search(self, query_embedding: List[float], limit: int = 5) -> List[Dict]:
        """
        Simple search without categories
        """
        # Get search results
        search_results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=min(50, limit * 2) if limit else 50,  # Get more than needed to filter properly
            include=["documents", "distances", "metadatas"]
        )
        
        all_results = []
        
        if search_results['documents'] and search_results['documents'][0]:
            for i, doc in enumerate(search_results['documents'][0]):
                distance = search_results['distances'][0][i]
                similarity = 1 - distance  # Convert distance to similarity
                
                all_results.append({
                    "content": doc,
                    "similarity": similarity,
                    "id": search_results['metadatas'][0][i].get('id', 'unknown')
                })
        
        # Sort by similarity (highest first)
        all_results.sort(key=lambda x: x['similarity'], reverse=True)
                
        return all_results[:limit]

    def filter_by_metrics(self, results: List[Dict], query: str) -> List[Dict]:
        """
        Reranks results based on TF-IDF cosine similarity between query and result content.

        :param results: List of results with a 'content' field
        :param query: The original query string
        :return: Reranked list of results
        """
        # Extract text corpus: query + all result contents
        texts = [query] + [res['content'] for res in results]

        # Compute TF-IDF vectors
        tfidf_vectorizer = TfidfVectorizer(stop_words='english')
        tfidf_matrix = tfidf_vectorizer.fit_transform(texts)

        # Compute cosine similarity of query (index 0) to each result
        similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()

        # Attach similarity scores to results
        for res, sim in zip(results, similarities):
            res['tfidf_score'] = sim

        # Sort results by TF-IDF similarity score
        reranked = sorted(results, key=lambda r: r['tfidf_score'], reverse=True)

        return reranked
    

    def clear_all(self):
        """
        Clear all stored data (useful for testing)
        """
        self.client.delete_collection(name="simple_chat_data")
        self.collection = self.client.get_or_create_collection(name="simple_chat_data")