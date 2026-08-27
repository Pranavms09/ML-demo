# FlowerAI — AI-Powered Flower Species Classifier 🌸

FlowerAI is a full-stack machine learning web application that identifies flower species from uploaded images using a custom-trained TensorFlow Convolutional Neural Network (CNN).

---

## 🌟 Architecture Overview

```
               ┌───────────────────────────────┐
               │    Next.js 14 Frontend        │
               │   (React, Tailwind CSS, TS)   │
               └──────────────┬────────────────┘
                              │
                    POST /predict (Multipart Image)
                              │
               ┌──────────────▼────────────────┐
               │     FastAPI Python Backend    │
               │ (Pillow, TensorFlow, NumPy)   │
               └──────────────┬────────────────┘
                              │
                   TensorFlow SavedModel
                (Auto-Discovered TFSMLayer)
```

- **Frontend**: Next.js 14 App Router, React 18, Tailwind CSS, TypeScript.
- **Backend**: Python 3.10+, FastAPI, Uvicorn, TensorFlow 2.16+, Pillow, NumPy.
- **ML Framework**: TensorFlow SavedModel loaded via `tf.keras.layers.TFSMLayer`.
- **Supported Classes**: Daisy, Dandelion, Rose, Sunflower, Tulip.

---

## 🚀 Quick Start Guide

### 1. Set Up & Run Backend (Terminal 1)

```bash
cd /home/pranavms09/Hackathons/flower_model/backend

# Create virtual environment (solves PEP 668 externally-managed error)
python3 -m venv .venv
source .venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Run automated backend test
python3 test_backend.py

# Start FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

*(Alternative quick install without virtualenv: `pip install -r requirements.txt --break-system-packages`)*

---

### 2. Set Up & Run Frontend (Terminal 2)

```bash
cd /home/pranavms09/Hackathons/flower_model/frontend

# Install Node dependencies
npm install

# Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
