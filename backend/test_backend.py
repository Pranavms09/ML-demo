"""
test_backend.py
---------------
Automated integration test for FlowerAI model loading and inference pipeline.
"""

import sys
import os

# Add backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from PIL import Image
import io
from model_loader import load_model, is_model_loaded, get_model_path
from predict import predict_flower, CLASS_NAMES

def run_tests():
    print("==========================================")
    print("Testing FlowerAI Backend & SavedModel")
    print("==========================================")

    # 1. Test model loading
    print("\n[Step 1] Loading SavedModel...")
    try:
        load_model()
        assert is_model_loaded(), "is_model_loaded() returned False after load_model()"
        print(f"✅ SavedModel loaded successfully from: {get_model_path()}")
    except Exception as e:
        print(f"❌ Model loading failed: {e}")
        return False

    # 2. Test synthetic image creation
    print("\n[Step 2] Creating synthetic test image (180x180 RGB PNG)...")
    img = Image.new("RGB", (200, 200), color=(255, 200, 100)) # yellow/orange sunflower-like test image
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    file_bytes = buf.getvalue()

    # 3. Test prediction pipeline
    print("\n[Step 3] Running inference pipeline...")
    try:
        result = predict_flower(file_bytes)
        print("✅ Inference complete! Result:")
        print(f"   Success:          {result.get('success')}")
        print(f"   Predicted Class:  {result.get('predicted_class')}")
        print(f"   Confidence:       {result.get('confidence')}%")
        print("   All Predictions:")
        for cls, prob in result.get('predictions', {}).items():
            print(f"     - {cls:10s}: {prob}%")

        # Verifications
        assert result.get('success') is True, "Result success field is not True"
        assert result.get('predicted_class') in CLASS_NAMES, f"Predicted class {result.get('predicted_class')} not in CLASS_NAMES"
        assert len(result.get('predictions')) == 5, f"Expected 5 predictions, got {len(result.get('predictions'))}"
        
        # Verify probabilities sum ~ 100%
        total_prob = sum(result.get('predictions').values())
        print(f"   Total Probability Sum: {total_prob:.2f}%")
        assert 98.0 <= total_prob <= 102.0, f"Probabilities sum to {total_prob}%, expected ~100%"

        # Verify predicted class has the highest probability
        highest_cls = max(result.get('predictions').items(), key=lambda x: x[1])[0]
        assert highest_cls == result.get('predicted_class'), f"Predicted class {result.get('predicted_class')} does not match max probability class {highest_cls}"

        print("\n✅ ALL BACKEND & MODEL TESTS PASSED SUCCESSFULLY!")
        return True

    except Exception as e:
        print(f"❌ Inference pipeline failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
