"""Tomato leaf-disease prediction service (Agro_GSC / SDP-2).

FastAPI service wrapping the trained MobileNetV2 CNN (5 classes).
The Go backend of Agro_GSC calls this service first (port 8001) for
tomato leaf photos; Google Gemini is the fallback.

Run from this directory (ml-leaf/):
    source ../.venv/bin/activate
    uvicorn main:app --host 0.0.0.0 --port 8001

Model facts (measured 1 Dec 2026, see models/metrics.txt):
  Backbone: MobileNetV2, classifier replaced with Dropout(0.2) + Linear(1280, 5)
  Val accuracy: 0.8933 (536/600) — 2,400 train / 600 val images
  Classes (index order, from models/labels.json at runtime):
    Bacterial_spot, Early_blight, Healthy, Late_blight, Leaf_mold

Only the disease label + confidence come from the CNN. The Bangla names
and severity levels below are curated static text, not model output.
"""

import io
import json
import os
from pathlib import Path

import torch
import torch.nn as nn
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
from PIL import Image
from torchvision import models, transforms

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "model.pt"
LABELS_PATH = BASE_DIR / "models" / "labels.json"

# Curated static text (NOT model output): Bangla name + severity per class.
CLASS_INFO = {
    "Bacterial_spot": {"bangla_name": "ব্যাকটেরিয়াজনিত দাগ", "severity": "medium"},
    "Early_blight":   {"bangla_name": "আগাম ধ্বসা",          "severity": "medium"},
    "Healthy":         {"bangla_name": "সুস্থ পাতা",           "severity": "low"},
    "Late_blight":     {"bangla_name": "নাবি ধ্বসা",           "severity": "high"},
    "Leaf_mold":       {"bangla_name": "পাতার ছত্রাক",          "severity": "high"},
}

# Preprocessing must match training/val: resize 128x128, ToTensor,
# ImageNet mean/std normalization.
PREPROCESS = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406],
                         std=[0.229, 0.224, 0.225]),
])

app = FastAPI(title="Agro_GSC Leaf-Disease Prediction Service")

# Loaded once at startup. None => model file missing/unreadable.
_model = None
_classes = None
_input_size = 128
_backbone = "mobilenet_v2"


def _build_model(num_classes: int = 5) -> nn.Module:
    """Rebuild the exact architecture the checkpoint was trained with."""
    model = models.mobilenet_v2(weights=None)
    model.classifier = nn.Sequential(
        nn.Dropout(0.2),
        nn.Linear(1280, num_classes),
    )
    return model


def _load_model() -> bool:
    """Load checkpoint + labels once. Returns True on success."""
    global _model, _classes, _input_size, _backbone
    if not MODEL_PATH.is_file():
        return False
    try:
        checkpoint = torch.load(MODEL_PATH, map_location="cpu",
                                weights_only=True)
        num_classes = int(checkpoint.get("num_classes", 5))
        _model = _build_model(num_classes)
        _model.load_state_dict(checkpoint["state_dict"])
        _model.eval()

        # Class order comes from labels.json at runtime (never hardcoded).
        _classes = None
        if LABELS_PATH.is_file():
            with open(LABELS_PATH, encoding="utf-8") as f:
                labels = json.load(f)
            _classes = labels.get("classes")
            _input_size = int(labels.get("input_size", 128))
            _backbone = labels.get("backbone", "mobilenet_v2")
        if not _classes:
            _classes = list(checkpoint.get("classes", []))
        if not _classes:
            return False
        return True
    except Exception:
        _model = None
        _classes = None
        return False


@app.on_event("startup")
def _startup() -> None:
    _load_model()


@app.get("/health")
def health():
    """{"status": "ok", "model_loaded": true} — 503 if the model is missing."""
    if _model is None or _classes is None:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "model_loaded": False},
        )
    return {"status": "ok", "model_loaded": True}


@app.get("/model-info")
def model_info():
    """Classes in index order, input size, backbone."""
    if _model is None or _classes is None:
        return JSONResponse(
            status_code=503,
            content={"error": "model not loaded"},
        )
    return {
        "classes": _classes,
        "input_size": _input_size,
        "backbone": _backbone,
    }


@app.post("/predict")
async def predict(image: UploadFile = File(None)):
    """Predict disease from a leaf photo (multipart field "image").

    Returns {"disease", "bangla_name", "confidence" (0-100),
             "severity", "top3": [{"disease", "confidence"} x3]}.
    Non-image or missing file -> HTTP 400 with {"error": ...}.
    """
    if image is None:
        return JSONResponse(
            status_code=400,
            content={"error": "missing file: upload an image in the 'image' field"},
        )
    if _model is None or _classes is None:
        return JSONResponse(
            status_code=503,
            content={"error": "model not loaded"},
        )

    try:
        raw = await image.read()
        pil_image = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception:
        return JSONResponse(
            status_code=400,
            content={"error": "invalid image file: could not decode as an image"},
        )

    tensor = PREPROCESS(pil_image).unsqueeze(0)
    with torch.no_grad():
        logits = _model(tensor)
        probs = torch.softmax(logits, dim=1)[0]

    top3_probs, top3_idx = torch.topk(probs, k=3)
    top3 = [
        {
            "disease": _classes[int(i)],
            "confidence": round(float(p) * 100, 2),
        }
        for p, i in zip(top3_probs, top3_idx)
    ]

    predicted = top3[0]["disease"]
    info = CLASS_INFO.get(predicted, {"bangla_name": predicted, "severity": "medium"})
    return {
        "disease": predicted,
        "bangla_name": info["bangla_name"],
        "confidence": top3[0]["confidence"],
        "severity": info["severity"],
        "top3": top3,
    }
