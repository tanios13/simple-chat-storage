import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import json
from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding

def load_data():
    with open("./test/data/scenarios.json", 'r') as f:
        return json.load(f)


def analyze_scores(scenarios):
    """
    Analyze cosine similarity scores for query-target pairs in scenarios.
    """
    embedding_model = SentenceTransformersEmbedding()
    scores = []
    samples = []
    
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            query_emb = embedding_model.get_embedding(sample['query'])
            target_emb = embedding_model.get_embedding(sample['target'])
            score = cosine_similarity([query_emb], [target_emb])[0][0]
            scores.append(score)
            samples.append(sample)
    
    scores = np.array(scores)
    print(f"Min: {scores.min():.3f}, Avg: {scores.mean():.3f}, Median: {np.median(scores):.3f}, Max: {scores.max():.3f}")
    
    # Print 3 lowest
    lowest_idx = np.argsort(scores)[:3]
    print("\n3 Lowest Scores:")
    for i, idx in enumerate(lowest_idx, 1):
        print(f"{i}. {scores[idx]:.3f} - Query: '{samples[idx]['query']}' Target: '{samples[idx]['target']}'")
    
    return scores


def analyze_distractor_scores(scenarios):
   """
   Analyze cosine similarity scores for query-distractor pairs in scenarios.
   """
   embedding_model = SentenceTransformersEmbedding()
   scores = []
   
   for scenario_samples in scenarios.values():
       for sample in scenario_samples:
           query_emb = embedding_model.get_embedding(sample['query'])
           for distractor in sample['distractors']:
               dist_emb = embedding_model.get_embedding(distractor)
               score = cosine_similarity([query_emb], [dist_emb])[0][0]
               scores.append(score)
   
   scores = np.array(scores)
   print(f"Distractor Scores - Min: {scores.min():.3f}, Avg: {scores.mean():.3f}, Median: {np.median(scores):.3f}, Max: {scores.max():.3f}")
   return scores


if __name__ == "__main__":
    data = load_data()
    print(f"Loaded {len(data)} scenarios")

    analyze_scores(data)
    analyze_distractor_scores(data)
