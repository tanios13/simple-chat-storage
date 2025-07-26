import json
import sys
import os
from collections import defaultdict

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.embeddings.sentence_transformers_embedding import SentenceTransformersEmbedding
from src.services.vector_service import VectorService
from src.services.llm_service import LLMService

def load_data():
    with open("./test/data/new_scenarios.json", 'r') as f:
        return json.load(f)

def test_scenarios_baseline(scenarios, topk=5):
    """Test scenarios WITHOUT LLM enhancement (baseline)"""
    print("🔸 TESTING WITHOUT LLM ENHANCEMENT (Baseline)")
    print("=" * 60)
    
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

            # Store target (no enhancement)
            target_emb = embedding_model.get_embedding(target_text)
            vector_service.store(target_text, target_emb)

            # Search (no enhancement)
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

    return top_hits, failed, total

def test_scenarios_enhanced(scenarios, topk=5):
    """Test scenarios WITH LLM enhancement"""
    print("\n🔹 TESTING WITH LLM ENHANCEMENT")
    print("=" * 60)
    
    llm_service = LLMService()
    vector_service = VectorService()
    vector_service.clear_all()

    top_hits = defaultdict(int)
    failed = []
    total = 0

    print("Storing all distractors with enhancement...")
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            for dist in sample['distractors']:
                # Enhance distractors too for fair comparison
                enhanced_dist = llm_service.prepare_text(dist)
                dist_emb = llm_service.get_embedding(enhanced_dist)
                vector_service.store(enhanced_dist, dist_emb)

    print(f"Running {sum(len(s) for s in scenarios.values())} scenarios with LLM enhancement...")
    for scenario_samples in scenarios.values():
        for sample in scenario_samples:
            total += 1

            target_text = sample['target']
            query_text = sample['query']

            # Store target with enhancement
            enhanced_target = llm_service.prepare_text(target_text)
            target_emb = llm_service.get_embedding(enhanced_target)
            vector_service.store(enhanced_target, target_emb)

            # Search with enhanced query
            query_emb = llm_service.get_embedding(query_text)
            raw_results = vector_service.search(query_emb, limit=topk)
            
            # Format results with LLM
            formatted_answer = llm_service.format_results(query_text, raw_results)

            # Evaluate - check if enhanced target is in results
            pos = None
            for j, result in enumerate(raw_results):
                if enhanced_target in result['content'] or target_text in result['content']:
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
                    "enhanced_target": enhanced_target,
                    "formatted_answer": formatted_answer,
                    "results": [r['content'] for r in raw_results]
                })

    return top_hits, failed, total

def print_results_comparison(baseline_hits, enhanced_hits, baseline_failed, enhanced_failed, total):
    """Print side-by-side comparison"""
    print("\n📊 PERFORMANCE COMPARISON")
    print("=" * 80)
    print(f"{'Metric':<15} {'Baseline (No LLM)':<20} {'Enhanced (With LLM)':<20} {'Improvement':<15}")
    print("-" * 80)
    
    for k in range(1, 6):  # Top-1 to Top-5
        baseline_count = baseline_hits[k]
        enhanced_count = enhanced_hits[k]
        baseline_pct = baseline_count / total * 100
        enhanced_pct = enhanced_count / total * 100
        improvement = enhanced_pct - baseline_pct
        
        improvement_str = f"{improvement:+.1f}%" if improvement != 0 else "0.0%"
        color = "🟢" if improvement > 0 else "🔴" if improvement < 0 else "🟡"
        
        print(f"Top-{k:<10} {baseline_count}/{total} ({baseline_pct:.0f}%)<10 {enhanced_count}/{total} ({enhanced_pct:.0f}%)<10 {color} {improvement_str:<10}")
    
    print("-" * 80)
    print(f"{'Failed Cases':<15} {len(baseline_failed):<20} {len(enhanced_failed):<20}")
    
    # Success rate improvement
    baseline_success = (total - len(baseline_failed)) / total * 100
    enhanced_success = (total - len(enhanced_failed)) / total * 100
    success_improvement = enhanced_success - baseline_success
    
    print(f"{'Success Rate':<15} {baseline_success:.1f}%<15 {enhanced_success:.1f}%<15 {success_improvement:+.1f}%")

def analyze_failed_cases(baseline_failed, enhanced_failed):
    """Analyze what types of cases improved or got worse"""
    print(f"\n🔍 FAILED CASE ANALYSIS")
    print("=" * 60)
    
    baseline_names = {f['name'] for f in baseline_failed}
    enhanced_names = {f['name'] for f in enhanced_failed}
    
    improved = baseline_names - enhanced_names
    worsened = enhanced_names - baseline_names
    still_failed = baseline_names & enhanced_names
    
    print(f"📈 Improved with LLM ({len(improved)}): {list(improved)[:5]}{'...' if len(improved) > 5 else ''}")
    print(f"📉 Worsened with LLM ({len(worsened)}): {list(worsened)[:5]}{'...' if len(worsened) > 5 else ''}")
    print(f"🔄 Still failing ({len(still_failed)}): {list(still_failed)[:5]}{'...' if len(still_failed) > 5 else ''}")
    
    # Show examples of improvements
    if improved:
        print(f"\n✅ Example of improvement:")
        improved_example = next(f for f in baseline_failed if f['name'] in improved)
        print(f"   Query: {improved_example['query']}")
        print(f"   Target: {improved_example['target']}")
        print(f"   LLM enhancement helped find the right answer!")
    
    # Show examples of degradation
    if worsened:
        print(f"\n❌ Example of degradation:")
        worsened_example = next(f for f in enhanced_failed if f['name'] in worsened)
        print(f"   Query: {worsened_example['query']}")
        print(f"   Target: {worsened_example['target']}")
        print(f"   Enhanced Target: {worsened_example.get('enhanced_target', 'N/A')}")
        print(f"   LLM enhancement may have hurt performance")

def main():
    print("🧪 LLM ENHANCEMENT COMPARISON TEST")
    print("Testing realistic information retrieval scenarios")
    print("=" * 80)
    
    # Load test data
    data = load_data()
    print(f"Loaded {sum(len(s) for s in data.values())} test scenarios")
    
    # Test baseline (no LLM)
    baseline_hits, baseline_failed, total = test_scenarios_baseline(data, topk=5)
    
    # Test enhanced (with LLM)  
    enhanced_hits, enhanced_failed, total = test_scenarios_enhanced(data, topk=5)
    
    # Compare results
    print_results_comparison(baseline_hits, enhanced_hits, baseline_failed, enhanced_failed, total)
    
    # Analyze what improved/worsened
    analyze_failed_cases(baseline_failed, enhanced_failed)
    
    print(f"\n🎉 Comparison test completed!")
    print(f"💡 This shows whether LLM enhancement improves retrieval accuracy")

if __name__ == "__main__":
    main()