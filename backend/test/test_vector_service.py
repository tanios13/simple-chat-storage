import json
import sys
import os
from collections import defaultdict

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.services.vector_service import VectorService

def load_data():
    with open("./test/data/scenarios.json", 'r') as f:
        return json.load(f)

def test_one_by_one_scenarios(scenarios, topk=5):
    print("Loading models...")
    embedding_model = SentenceTransformersEmbedding()
    vector_service = VectorService()
    vector_service.clear_all()

    top_hits = defaultdict(int)
    failed = []
    total = 0

    print("Storing all distractors...")
    # First pass: store all distractors
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            for dist in sample['distractors']:
                dist_emb = embedding_model.get_embedding(dist)
                vector_service.store(dist, dist_emb)

    print(f"Running {sum(len(s) for s in scenarios.values())} scenarios...")
    # Second pass: evaluate each sample
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            total += 1

            # Store target
            target_emb = embedding_model.get_embedding(sample['target'])
            vector_service.store(sample['target'], target_emb)

            # Search
            query_emb = embedding_model.get_embedding(sample['query'])
            results = vector_service.search(query_emb, limit=topk)

            # Evaluate position
            pos = None
            for j, result in enumerate(results):
                if result['content'] == sample['target']:
                    pos = j + 1
                    break

            if pos:
                for k in range(pos, topk + 1):
                    top_hits[k] += 1
            else:
                failed.append(sample['name'])

    print("\nOne-by-One Evaluation Results:")

    # Print results
    for k in range(1, topk + 1):
        count = top_hits[k]
        print(f"Top-{k}: {count}/{total} ({count / total * 100:.0f}%)")

    if failed:
        print(f"Failed  ({len(failed)}): {failed}")


def test_scenarios(scenarios, topk=5):
    print("Loading models...")
    embedding_model = SentenceTransformersEmbedding()
    vector_service = VectorService()
    vector_service.clear_all()

    top_hits = defaultdict(int)
    failed = []
    total = 0

    print("Storing all distractors...")
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            for dist in sample['distractors']:
                dist_emb = embedding_model.get_embedding(dist)
                vector_service.store(dist, dist_emb)

    print(f"Running {sum(len(s) for s in scenarios.values())} scenarios...")
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            total += 1

            target_text = sample['target']
            query_text = sample['query']

            # Store target
            target_emb = embedding_model.get_embedding(target_text)
            vector_service.store(target_text, target_emb)

            # Search
            query_emb = embedding_model.get_embedding(query_text)
            results = vector_service.search(query_emb, limit=topk)

            # Evaluate
            pos = None
            for j, result in enumerate(results):
                if result['content'] == target_text:
                    pos = j + 1
                    break

            if pos:
                for k in range(pos, topk + 1):
                    top_hits[k] += 1
            else:
                failed.append({
                    "name": sample.get("name", "Unnamed Sample"),
                    "query": query_text,
                    "target": target_text,
                    "results": [r['content'] for r in results]
                })

    print("\nAll Evaluation Results:")
    # Print top-k results
    for k in range(1, topk + 1):
        count = top_hits[k]
        print(f"Top-{k}: {count}/{total} ({count / total * 100:.0f}%)")

    # Print error analysis
    if failed:
        print(f"\nFailed Samples ({len(failed)}):")
        for f in failed:
            print("\n---")
            print(f"Sample: {f['name']}")
            print(f"Query: {f['query']}")
            print(f"Target: {f['target']}")
            print("Top Results:")
            for i, r in enumerate(f['results'], 1):
                print(f"{i}. {r}")



def test_reranker(scenarios, topk=5):
    print("Loading models...")
    embedding_model = SentenceTransformersEmbedding()
    vector_service = VectorService()
    vector_service.clear_all()

    top_hits = defaultdict(int)
    failed = []
    total = 0

    print("Storing all distractors...")
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            for dist in sample['distractors']:
                dist_emb = embedding_model.get_embedding(dist)
                vector_service.store(dist, dist_emb)

    print(f"Running reranker on {sum(len(s) for s in scenarios.values())} samples...")

    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            total += 1

            query_text = sample['query']
            target_text = sample['target']

            # Store target
            target_emb = embedding_model.get_embedding(target_text)
            vector_service.store(target_text, target_emb)

            # Retrieve candidates with vector search
            query_emb = embedding_model.get_embedding(query_text)
            results = vector_service.search(query_emb, limit=topk)

            # Rerank with TF-IDF
            reranked_results = vector_service.filter_by_metrics(results, query_text)

            # Check position of the target after reranking
            pos = None
            for j, result in enumerate(reranked_results):
                if result['content'] == target_text:
                    pos = j + 1
                    break

            if pos:
                for k in range(pos, topk + 1):
                    top_hits[k] += 1
            else:
                failed.append({
                    "name": sample.get("name", "Unnamed Sample"),
                    "query": query_text,
                    "target": target_text,
                    "reranked_results": [r['content'] for r in reranked_results]
                })

    # Print metrics
    for k in range(1, topk + 1):
        count = top_hits[k]
        print(f"Top-{k} (after reranking): {count}/{total} ({count / total * 100:.0f}%)")

    # Error analysis
    if failed:
        print(f"\nFailed Samples ({len(failed)}):")
        for f in failed:
            print("\n---")
            print(f"Sample: {f['name']}")
            print(f"Query: {f['query']}")
            print(f"Target: {f['target']}")
            print("Reranked Top Results:")
            for i, r in enumerate(f['reranked_results'], 1):
                print(f"{i}. {r}")



if __name__ == "__main__":
    data = load_data()
    print(f"Loaded {len(data)} scenarios")
    test_scenarios(data, topk=3)
    #test_one_by_one_scenarios(data, topk=3)
    #test_reranker(data, topk=3)
