import json
import os
import zipfile

from google.cloud import storage
from google.oauth2 import service_account


BUCKET_NAME = "flowerai-pranav-model-2026"
BLOB_NAME = "flower_classifier_model.zip"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DOWNLOAD_DIR = os.path.join(BASE_DIR, "model_download")
ZIP_PATH = os.path.join(DOWNLOAD_DIR, "flower_classifier_model.zip")
EXTRACT_DIR = os.path.join(DOWNLOAD_DIR, "flower_classifier_model")

LOCAL_CREDENTIALS_PATH = os.path.join(
    BASE_DIR, "service-account.json"
)


def get_storage_client():
    """
    Create a Google Cloud Storage client.

    Local development:
        Uses service-account.json

    Render / production:
        Uses GOOGLE_SERVICE_ACCOUNT_JSON environment variable.
    """

    # Production: credentials stored as an environment variable
    credentials_json = os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON")

    if credentials_json:
        print("Using Google Cloud credentials from environment variable.")

        service_account_info = json.loads(credentials_json)

        credentials = (
            service_account.Credentials
            .from_service_account_info(service_account_info)
        )

        return storage.Client(
            credentials=credentials,
            project=service_account_info.get("project_id")
        )

    # Local development: credentials stored in a local JSON file
    if os.path.exists(LOCAL_CREDENTIALS_PATH):
        print("Using local service-account.json credentials.")

        return storage.Client.from_service_account_json(
            LOCAL_CREDENTIALS_PATH
        )

    raise RuntimeError(
        "Google Cloud credentials were not found. "
        "Set GOOGLE_SERVICE_ACCOUNT_JSON or provide service-account.json locally."
    )


def download_and_extract_model():
    """Download the TensorFlow SavedModel ZIP if necessary and extract it."""

    # If the model is already extracted, don't download it again
    saved_model_path = os.path.join(
        EXTRACT_DIR,
        "saved_model.pb"
    )

    if os.path.exists(saved_model_path):
        print("Model already exists. Skipping download.")
        return EXTRACT_DIR

    os.makedirs(DOWNLOAD_DIR, exist_ok=True)

    print("Connecting to Google Cloud Storage...")

    client = get_storage_client()

    bucket = client.bucket(BUCKET_NAME)
    blob = bucket.blob(BLOB_NAME)

    print("Downloading model...")
    blob.download_to_filename(ZIP_PATH)

    print("Extracting model...")

    with zipfile.ZipFile(ZIP_PATH, "r") as zip_ref:
        zip_ref.extractall(DOWNLOAD_DIR)

    # Delete ZIP after extraction to save disk space
    if os.path.exists(ZIP_PATH):
        os.remove(ZIP_PATH)

    # Verify the model was extracted correctly
    if not os.path.exists(saved_model_path):
        raise RuntimeError(
            "Model extraction completed, but saved_model.pb was not found at: "
            f"{saved_model_path}"
        )

    print("Model downloaded and extracted successfully!")

    return EXTRACT_DIR


if __name__ == "__main__":
    model_path = download_and_extract_model()
    print(f"Model path: {model_path}")