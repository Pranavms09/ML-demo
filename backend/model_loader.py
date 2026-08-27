"""
model_loader.py
---------------
Loads the TensorFlow SavedModel once at application startup and caches it
as a module-level singleton. Auto-discovers saved_model.pb if nested inside
subdirectories (e.g. from Google Drive ZIP extractions).
"""

import os
import logging
import tensorflow as tf
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# ── Module-level singleton ──────────────────────────────────────────────────
_model = None
_model_loaded = False
_model_path_used = None


def find_saved_model_dir(start_path: str) -> str:
    """
    Recursively search start_path for a directory containing 'saved_model.pb'.
    Returns the absolute path to the directory containing 'saved_model.pb'.
    Raises FileNotFoundError if not found.
    """
    if os.path.isfile(start_path):
        start_path = os.path.dirname(start_path)

    if not os.path.exists(start_path):
        raise FileNotFoundError(f"Path does not exist: {start_path}")

    # Check if start_path directly contains saved_model.pb
    if os.path.isfile(os.path.join(start_path, "saved_model.pb")):
        return os.path.abspath(start_path)

    # Search subdirectories
    for root, dirs, files in os.walk(start_path):
        if "saved_model.pb" in files:
            logger.info(f"Discovered saved_model.pb at: {root}")
            return os.path.abspath(root)

    raise FileNotFoundError(
        f"Could not find 'saved_model.pb' anywhere in {start_path}.\n"
        "Please make sure your TensorFlow SavedModel folder is placed inside backend/model/."
    )


def load_model() -> None:
    """
    Locate and load the TFSMLayer model.
    Called once during FastAPI startup.
    """
    global _model, _model_loaded, _model_path_used

    configured_path = os.getenv("MODEL_PATH", "./model")
    if not os.path.isabs(configured_path):
        base_dir = os.path.dirname(os.path.abspath(__file__))
        configured_path = os.path.join(base_dir, configured_path)

    logger.info(f"Searching for SavedModel starting at: {configured_path}")

    try:
        model_dir = find_saved_model_dir(configured_path)
    except FileNotFoundError as e:
        logger.error(str(e))
        raise RuntimeError(str(e))

    # Verify variables folder exists
    variables_dir = os.path.join(model_dir, "variables")
    if not os.path.exists(variables_dir):
        logger.warning(f"Note: 'variables' directory not found in {model_dir}")

    logger.info(f"Loading TFSMLayer from discovered path: {model_dir}")

    _model = tf.keras.layers.TFSMLayer(
        model_dir,
        call_endpoint="serving_default",
    )

    # Warm-up pass to trigger graph compilation and verify inference works
    dummy = tf.zeros([1, 180, 180, 3], dtype=tf.float32)
    output = _model(dummy, training=False)

    if "output_0" not in output:
        logger.warning(f"Expected output key 'output_0' not found in model output dictionary. Keys present: {list(output.keys())}")

    _model_loaded = True
    _model_path_used = model_dir
    logger.info(f"Model loaded and warmed up successfully from: {model_dir}")


def get_model() -> tf.keras.layers.TFSMLayer:
    """Return the cached model. Raises if load_model() was not called first."""
    if _model is None:
        raise RuntimeError("Model has not been loaded yet. Call load_model() first.")
    return _model


def is_model_loaded() -> bool:
    """Return True if the model was loaded successfully."""
    return _model_loaded


def get_model_path() -> str:
    """Return the path of the loaded model."""
    return _model_path_used or ""
