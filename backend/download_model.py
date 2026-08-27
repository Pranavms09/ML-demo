import os
import json
import zipfile
from dotenv import load_dotenv
from google.cloud import storage

load_dotenv()

BUCKET_NAME = "flowerai-pranav-model-2026"
BLOB_NAME = "flower_classifier_model.zip"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DOWNLOAD_DIR = os.path.join(BASE_DIR, "model_download")
ZIP_PATH = os.path.join(DOWNLOAD_DIR, "flower_classifier_model.zip")
EXTRACT_DIR = os.path.join(DOWNLOAD_DIR, "flower_classifier_model")


def download_and_extract_model():
    # If the model is already extracted, don't download it again
    saved_model_path = os.path.join(EXTRACT_DIR, "saved_model.pb")

    if os.path.exists(saved_model_path):
        print("Model already exists. Skipping download.")
        return EXTRACT_DIR

    os.makedirs(DOWNLOAD_DIR, exist_ok=True)

    print("Connecting to Google Cloud Storage...")

    # Get Google service account JSON from environment variable
    service_account_json = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON")

    if not service_account_json:
        raise ValueError(
            "GOOGLE_SERVICE_ACCOUNT_JSON environment variable is not set."
        )

    # Convert JSON string into a Python dictionary
    service_account_info = json.loads(service_account_json)

    # Authenticate with Google Cloud
    client = storage.Client.from_service_account_info(
        service_account_info
    )

    bucket = client.bucket(BUCKET_NAME)
    blob = bucket.blob(BLOB_NAME)

    print("Downloading model...")
    blob.download_to_filename(ZIP_PATH)

    print("Extracting model...")

    with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
        zip_ref.extractall(DOWNLOAD_DIR)

    # Delete ZIP after extraction to save disk space
    os.remove(ZIP_PATH)

    print("Model downloaded and extracted successfully!")

    return EXTRACT_DIR


if __name__ == "__main__":
    model_path = download_and_extract_model()
    print(f"Model path: {model_path}")