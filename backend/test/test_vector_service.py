
import json
from collections import defaultdict
from src.services.vector_service import VectorService

def load_data():
    with open("./test/data/new_scenarios.json", 'r') as f:
        return json.load(f)

def test_scenarios_baseline(notes, queries, topk=5):
    print("🔸 TESTING WITHOUT LLM ENHANCEMENT (Baseline)")
    print("=" * 60)
    import random
    import string
    vector_service = VectorService()
    user_id = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
    vector_service.clear_all(user_id)

    # Store all notes
    print("Storing all notes...")
    for note in notes:
        vector_service.store(note, user_id)

    top_hits = defaultdict(int)
    failed = []
    total = 0

    print(f"Running {len(queries)} queries...")
    for query in queries:
        total += 1
        query_text = query['target']
        expected_text = query['expected_close']
        results = vector_service.search(query_text, user_id, limit=topk)

        pos = None
        matched_score = None
        for j, result in enumerate(results):
            if result['content'] == expected_text:
                pos = j + 1
                matched_score = result.get('similarity', None)
                break

        if pos:
            for k in range(pos, topk + 1):
                top_hits[k] += 1
            print(f"Query: '{query_text}' | Matched: '{expected_text}' | Similarity: {matched_score:.4f}")
        else:
            failed.append({
                "query": query_text,
                "expected": expected_text,
                "results": [r['content'] for r in results]
            })
            print(f"Query: '{query_text}' | FAILED to match | Similarity: None")

    return top_hits, failed, total

def main():
    print("🧪 LLM ENHANCEMENT COMPARISON TEST")
    print("Testing realistic information retrieval scenarios")
    print("=" * 80)
    data = load_data()
    notes = data["notes"]
    queries = data["queries"]
    print(f"Loaded {len(notes)} notes and {len(queries)} queries")

    baseline_hits, baseline_failed, total = test_scenarios_baseline(notes, queries, topk=5)

    print("\nBaseline Results:")
    for k in sorted(baseline_hits.keys()):
        print(f"Top {k}: {baseline_hits[k]} hits ({baseline_hits[k] / total * 100:.2f}%)")
    print(f"Failed: {len(baseline_failed)} queries")
    print(f"Total: {total} queries")

    print("\nFirst 5 failed queries:")
    for i, failed_sample in enumerate(baseline_failed[:5]):
        print(json.dumps(failed_sample, indent=2))

if __name__ == "__main__":
    main()