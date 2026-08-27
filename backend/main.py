"""
main.py
-------
FlowerAI FastAPI backend server.

Routes:
  GET  /health   → Health status and loaded classes
  POST /predict  → Flower classification from uploaded image

Run:
  uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from model_loader import is_model_loaded, load_model, get_model_path
from download_model import download_and_extract_model
from predict import predict_flower, CLASS_NAMES

# ── Configuration ────────────────────────────────────────────────────────────
load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)

ALLOWED_ORIGINS_ENV = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
ALLOWED_ORIGINS = [origin.strip() for origin in ALLOWED_ORIGINS_ENV.split(",") if origin.strip()]

# Accepted image MIME types and file extensions
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


# ── Lifespan (startup / shutdown) ────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Download the ML model if needed, then load it once at startup."""

    logger.info("==========================================")
    logger.info("Starting FlowerAI FastAPI Backend")
    logger.info("==========================================")

    try:
        # Step 1: Download and extract the model from Google Cloud Storage
        logger.info("Checking ML model availability...")

        model_path = download_and_extract_model()

        logger.info(f"Model is available at: {model_path}")

        # Step 2: Tell model_loader where to search
        os.environ["MODEL_PATH"] = model_path

        # Step 3: Load the TensorFlow SavedModel
        logger.info("Loading TensorFlow model...")
        load_model()

        logger.info(
            f"Model successfully ready for inference from: {get_model_path()}"
        )

    except Exception as e:
        logger.exception(f"Failed to initialize TensorFlow model: {e}")
        # Server starts anyway so /health can report status: unhealthy

    yield

    logger.info("Shutting down FlowerAI FastAPI Backend.")

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="FlowerAI API",
    description="Flower species classification backend powered by TensorFlow & FastAPI.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# ── Routes ───────────────────────────────────────────────────────────────────
@app.get("/health", tags=["Monitoring"])
async def health_check():
    """
    Returns the health status of the API, model status, and supported flower classes.
    """
    model_ready = is_model_loaded()
    return {
        "status": "healthy" if model_ready else "unhealthy",
        "model_loaded": model_ready,
        "classes": CLASS_NAMES,
    }


@app.post("/predict", tags=["Inference"])
async def predict(file: UploadFile = File(...)):
    """
    Classify an uploaded flower image file.

    - Accepts multipart/form-data with field name 'file'.
    - Supports JPG, JPEG, PNG, WEBP.
    - Returns JSON response with predicted class, confidence, and all class probabilities.
    """
    # 1. Verify model is loaded
    if not is_model_loaded():
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded. Ensure SavedModel directory is placed in backend/model/.",
        )

    # 2. File filename check
    if not file or not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file provided in the request.",
        )

    ext = os.path.splitext(file.filename)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Supported formats: JPG, JPEG, PNG, WEBP.",
        )

    # 3. Read image bytes
    try:
        file_bytes = await file.read()
    except Exception as e:
        logger.error(f"Error reading uploaded file '{file.filename}': {e}")
        raise HTTPException(
            status_code=400,
            detail="Could not read the uploaded file.",
        )

    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty.",
        )

    # 4. Perform prediction pipeline
    try:
        result = predict_flower(file_bytes)
    except Exception as e:
        logger.exception(f"Inference failed for file '{file.filename}': {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process image: {str(e)}",
        )

    logger.info(
        f"Prediction complete: '{result['predicted_class']}' "
        f"({result['confidence']}%) for file '{file.filename}'"
    )
    return result
