import logging
import uuid
from typing import Dict, List

import chromadb
import numpy as np

from src.embeddings.sentence_transformers import SentenceTransformersEmbedding
from src.services.llm_service import LLMService

# Get a logger instance
logger = logging.getLogger(__name__)


class VectorService:
    def __init__(self):
        try:
            self.client = chromadb.PersistentClient(path="./data/chroma_db")
            self.embedding_model = SentenceTransformersEmbedding()
            self.llm = LLMService()
        except Exception as e:
            logger.exception(f"Failed to initialize VectorService: {e}")
            raise

    def _normalize(self, vec: np.ndarray) -> np.ndarray:
        return vec / np.linalg.norm(vec)

    def store(self, content: str, user_id: str) -> str:
        """
        Store content and assign a unique document id for later modification
        """
        try:
            embedding = self.embedding_model.get_embedding(content)
            normalized_embedding = self._normalize(np.array(embedding)).tolist()
            doc_id = str(uuid.uuid4())
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            enhanced_content = self.llm.preprocess_text(content)
            collection.add(
                embeddings=[normalized_embedding],
                documents=[enhanced_content],
                metadatas=[{"id": doc_id}],
                ids=[doc_id],
            )
            return doc_id, enhanced_content
        except Exception as e:
            logger.exception(f"Error in store for user {user_id}: {e}")
            raise

    def search(self, query: str, user_id: str, limit: int = 3) -> List[Dict]:
        """
        Search
        """
        try:
            # Get the embedding for the query
            query_embedding = self.embedding_model.get_embedding(query)

            # Normalize the query embedding
            normalized_query_embedding = self._normalize(
                np.array(query_embedding)
            ).tolist()

            # Get search results
            # Use the user's collection
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            search_results = collection.query(
                query_embeddings=[normalized_query_embedding],
                n_results=limit,
                include=["documents", "distances", "metadatas"],
            )
            filtered_results = []
            if search_results["documents"] and search_results["documents"][0]:
                for i, doc in enumerate(search_results["documents"][0]):
                    distance = search_results["distances"][0][i]
                    similarity = (2 - distance) / 2
                    metadata = search_results["metadatas"][0][i]
                    filtered_results.append(
                        {
                            "content": doc,
                            "similarity": similarity,
                            "id": metadata.get("id", "unknown"),
                        }
                    )
            # Sort by similarity (highest first)
            filtered_results.sort(key=lambda x: x["similarity"], reverse=True)
            # Apply the final limit after filtering
            return filtered_results[:limit]
        except Exception as e:
            logger.exception(f"Error in search for user {user_id}: {e}")
            raise

    def modify(self, content: str, user_id: str, doc_id: str):
        """
        Modify the content of a stored document by its id for a user
        """
        try:
            embedding = self.embedding_model.get_embedding(content)
            normalized_embedding = self._normalize(np.array(embedding)).tolist()
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            # ChromaDB does not support direct update, so upsert is used
            collection.upsert(
                embeddings=[normalized_embedding],
                documents=[content],
                metadatas=[{"id": doc_id}],
                ids=[doc_id],
            )
        except Exception as e:
            logger.exception(f"Error in modify for user {user_id}, doc {doc_id}: {e}")
            raise

    def delete(self, user_id: str, doc_id: str):
        """
        Delete a stored document by its id for a user
        """
        try:
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            collection.delete(ids=[doc_id])
        except Exception as e:
            logger.exception(f"Error in delete for user {user_id}, doc {doc_id}: {e}")
            raise

    def count_documents(self, user_id: str) -> int:
        """
        Count the number of documents stored for a user
        """
        try:
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            return collection.count()
        except Exception as e:
            logger.exception(f"Error in count_documents for user {user_id}: {e}")
            raise

    def get_all_documents(self, user_id: str) -> List[Dict]:
        """
        Get all documents stored for a user with their IDs
        """
        try:
            collection = self.client.get_or_create_collection(
                name=f"chat_data_{user_id}"
            )
            # Get all documents in the collection
            results = collection.get(include=["documents", "metadatas"])

            documents = []
            if results["documents"] and results["metadatas"]:
                for i, doc in enumerate(results["documents"]):
                    metadata = results["metadatas"][i]
                    documents.append(
                        {"id": metadata.get("id", "unknown"), "content": doc}
                    )

            return documents
        except Exception as e:
            logger.exception(f"Error in get_all_documents for user {user_id}: {e}")
            raise

    def clear_all(self, user_id: str):
        """
        Clear all stored data for a user (useful for testing)
        """
        try:
            self.client.delete_collection(name=f"chat_data_{user_id}")
        except ValueError:
            # This is expected if the collection doesn't exist, so we can ignore it.
            pass
        except Exception as e:
            logger.exception(f"Error in clear_all for user {user_id}: {e}")
            raise
