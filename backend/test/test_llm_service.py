import time
import json

def load_test_data(filename="./test/data/typos.json"):
    """Load typos from JSON file"""
    with open(filename, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Convert to flat test cases with language info
    test_cases = []
    for language in data:
        for correct_word, typos in data[language].items():
            for typo in typos:
                test_cases.append((typo, correct_word, language))
    
    return test_cases

def test_auto_correct(test_cases):
    """Test SymSpell"""
    try:
        import pkg_resources
        from symspellpy import SymSpell, Verbosity
        
        sym_spell = SymSpell(max_dictionary_edit_distance=2)
        dictionary_path = pkg_resources.resource_filename("symspellpy", "frequency_dictionary_en_82_765.txt")
        sym_spell.load_dictionary(dictionary_path, term_index=0, count_index=1)
        
        correct = 0
        total = len(test_cases)
        
        start_time = time.time()
        for typo, expected in test_cases:
            suggestions = sym_spell.lookup(typo, Verbosity.CLOSEST)
            corrected = suggestions[0].term if suggestions else typo
            if corrected == expected:
                correct += 1
        
        elapsed = time.time() - start_time
        accuracy = (correct / total) * 100
        
        print(f"SymSpell: {accuracy:.1f}% ({correct}/{total}) - {elapsed:.2f}s")
        return accuracy
        
    except ImportError:
        print("SymSpell: Not installed")
        return 0


def main():
    print("Loading test data from typos.json...")
    try:
        test_cases = load_test_data()
        print(f"Loaded {len(test_cases)} test cases\n")
        
        print("Testing typo correction libraries:")
        print("-" * 50)
        
        results = {}
        results['PySpellChecker'] = test_auto_correct(test_cases)
        
        print("\n" + "=" * 50)
        print("SUMMARY:")
        best_library = max(results, key=results.get)
        for lib, score in sorted(results.items(), key=lambda x: x[1], reverse=True):
            if score > 0:
                marker = " ⭐" if lib == best_library else ""
                print(f"{lib}: {score:.1f}%{marker}")
        
    except FileNotFoundError:
        print("Error: typos.json file not found!")
        print("Make sure the JSON file is in the same directory as this script.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()