import json
import numpy as np
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
import statistics

def cosine_similarity(vec1, vec2):
    """Calculate cosine similarity between two vectors."""
    vec1 = vec1 / np.linalg.norm(vec1)
    vec2 = vec2 / np.linalg.norm(vec2)

    vec1_np = np.array(vec1)
    vec2_np = np.array(vec2)
    
    dot_product = np.dot(vec1_np, vec2_np)
    norm1 = np.linalg.norm(vec1_np)
    norm2 = np.linalg.norm(vec2_np)
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
    
    return dot_product / (norm1 * norm2)

def analyze_query_expected_similarity(data):
    """
    Compute similarity scores between queries and their expected notes.
    Display min, average, median, and max scores.
    """
    model = SentenceTransformersEmbedding()
    queries = [query_data["target"] for query_data in data["queries"]]
    expected_notes = [query_data["expected_close"] for query_data in data["queries"]]
    query_embeddings = model.get_embedding(queries)
    expected_embeddings = model.get_embedding(expected_notes)
    similarity_scores = [cosine_similarity(query_embeddings[i], expected_embeddings[i]) for i in range(len(queries))]
    similarity_scores_pos = [(s + 1) / 2 for s in similarity_scores]
    print("\nQUERY-EXPECTED SIMILARITY STATISTICS (POSITIVE ONLY)")
    print(f"Min: {min(similarity_scores_pos):.4f}")
    print(f"Avg: {statistics.mean(similarity_scores_pos):.4f}")
    print(f"Median: {statistics.median(similarity_scores_pos):.4f}")
    print(f"Max: {max(similarity_scores_pos):.4f}")
    return similarity_scores_pos

def analyze_query_distractor_similarity(data):
    """
    Remove expected notes from all notes to create distractors,
    then compute similarity between queries and distractor notes.
    Display min, average, median, and max scores.
    """
    model = SentenceTransformersEmbedding()
    all_notes = data["notes"]
    expected_notes = [query_data["expected_close"] for query_data in data["queries"]]
    queries = [query_data["target"] for query_data in data["queries"]]
    distractor_notes = [note for note in all_notes if note not in expected_notes]
    query_embeddings = model.get_embedding(queries)
    distractor_embeddings = model.get_embedding(distractor_notes)
    all_similarities = [cosine_similarity(query_embeddings[i], distractor_embeddings[j]) for i in range(len(queries)) for j in range(len(distractor_notes))]
    all_similarities_pos = [(s + 1) / 2 for s in all_similarities]
    print("\nQUERY-DISTRACTOR SIMILARITY STATISTICS (POSITIVE ONLY)")
    print(f"Min: {min(all_similarities_pos):.4f}")
    print(f"Avg: {statistics.mean(all_similarities_pos):.4f}")
    print(f"Median: {statistics.median(all_similarities_pos):.4f}")
    print(f"Max: {max(all_similarities_pos):.4f}")
    print(f"Total pairs: {len(all_similarities_pos)}")
    return all_similarities_pos

def main():
    # Read data from JSON file
    with open('./test/data/new_scenarios.json', 'r') as file:
        data = json.load(file)
    
    # Run both analyses
    analyze_query_expected_similarity(data)
    analyze_query_distractor_similarity(data)

if __name__ == "__main__":
    main()