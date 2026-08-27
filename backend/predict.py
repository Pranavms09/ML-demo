"""
predict.py
----------
Image preprocessing and model inference pipeline.

Preprocessing contract (matches Colab training pipeline):
  1. Receive uploaded image
  2. Open using Pillow
  3. Convert to RGB
  4. Resize to 180 x 180
  5. Convert to NumPy float32 array
  6. Keep values in [0, 255] (model contains Rescaling(1./255) internally)
  7. Add batch dimension -> (1, 180, 180, 3)
  8. Run SavedModel TFSMLayer inference
  9. Extract 'output_0'
 10. Check if logits vs probabilities and apply softmax if needed
 11. Format JSON output with success=True, predicted_class, confidence, predictions
"""

import io
import logging
from typing import Dict, Tuple

import numpy as np
import tensorflow as tf
from PIL import Image

from model_loader import get_model

logger = logging.getLogger(__name__)

# ── Class definitions (MUST match training order exactly) ───────────────────
CLASS_NAMES = ["daisy", "dandelion", "rose", "sunflower", "tulip"]


def preprocess_image(file_bytes: bytes) -> tf.Tensor:
    """
    Convert raw image bytes into the float32 tensor format expected by the model.

    Steps:
      1. Open with Pillow
      2. Convert to RGB (handles RGBA, grayscale, palette modes)
      3. Resize to 180 × 180 using Lanczos resampling
      4. Convert to float32 NumPy array in [0, 255] range
      5. Add batch dimension: (180, 180, 3) → (1, 180, 180, 3)
    """
    image = Image.open(io.BytesIO(file_bytes))
    image = image.convert("RGB")
    image = image.resize((180, 180), resample=Image.LANCZOS)

    image_array = np.array(image, dtype=np.float32)    # shape: (180, 180, 3)
    image_tensor = tf.expand_dims(image_array, axis=0)  # shape: (1, 180, 180, 3)

    logger.debug(f"Preprocessed tensor shape: {image_tensor.shape}, dtype: {image_tensor.dtype}")
    return image_tensor


def run_inference(image_tensor: tf.Tensor) -> np.ndarray:
    """
    Run the image tensor through the TFSMLayer model and return
    per-class probabilities as a 1D numpy array.

    - Extracts dictionary key 'output_0'.
    - Dynamically detects whether the model outputs raw logits or probabilities.
    - Applies softmax if the output is raw logits.
    """
    model = get_model()

    output_dict = model(image_tensor, training=False)
    
    if "output_0" in output_dict:
        raw_output = output_dict["output_0"].numpy()[0]
    else:
        # Fallback to the first dictionary key if output_0 is named differently
        first_key = list(output_dict.keys())[0]
        logger.warning(f"Key 'output_0' not found. Using output key '{first_key}'")
        raw_output = output_dict[first_key].numpy()[0]

    # Check if raw_output already looks like softmax probabilities
    # (all values >= 0 and sum close to 1.0)
    is_already_softmax = (
        np.all(raw_output >= 0.0) and np.isclose(np.sum(raw_output), 1.0, atol=1e-2)
    )

    if is_already_softmax:
        probabilities = raw_output
        logger.info("Model output is already normalized probabilities.")
    else:
        # Raw logits output -> apply softmax
        probabilities = tf.nn.softmax(raw_output).numpy()
        logger.info("Applied softmax to model raw logits.")

    return probabilities


def format_predictions(probabilities: np.ndarray) -> Dict:
    """
    Convert raw probability array into the required API response schema.

    Returns:
        {
            "success": True,
            "predicted_class": "sunflower",
            "confidence": 87.42,
            "predictions": {
                "daisy": 2.10,
                "dandelion": 1.80,
                "rose": 8.20,
                "sunflower": 87.42,
                "tulip": 0.48
            }
        }
    """
    percentages = (probabilities * 100).tolist()

    # Build class -> percentage mapping in exact order
    class_probs = {
        CLASS_NAMES[i]: round(percentages[i], 2)
        for i in range(len(CLASS_NAMES))
    }

    # Identify the winning class
    predicted_idx = int(np.argmax(probabilities))
    predicted_class = CLASS_NAMES[predicted_idx]
    confidence = round(percentages[predicted_idx], 2)

    # Sort predictions from highest to lowest probability
    sorted_predictions = dict(
        sorted(class_probs.items(), key=lambda x: x[1], reverse=True)
    )

    return {
        "success": True,
        "predicted_class": predicted_class,
        "confidence": confidence,
        "predictions": sorted_predictions,
    }


def predict_flower(file_bytes: bytes) -> Dict:
    """
    Full pipeline: bytes → preprocessed tensor → inference → formatted response.
    """
    image_tensor = preprocess_image(file_bytes)
    probabilities = run_inference(image_tensor)
    return format_predictions(probabilities)
