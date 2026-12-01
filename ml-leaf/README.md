# Agro_GSC — Tomato Leaf-Disease Prediction Service

FastAPI service wrapping the trained tomato leaf-disease CNN for
Agro_GSC (SDP-2). It answers one question: *what disease is on this
tomato leaf photo?*

## How it fits Agro_GSC

The Go backend calls **this service first** (port 8001) when a user
uploads a tomato leaf photo. The CNN returns the disease label and a
confidence. **Google Gemini is the fallback** — used only when this
service is unreachable or returns an error. No Gemini code lives here.

## Model facts

- **Backbone:** MobileNetV2 (ImageNet-pretrained, frozen), classifier
  replaced with Dropout(0.2) + Linear(1280, 5)
- **Classes (5, index order):** `Bacterial_spot`, `Early_blight`,
  `Healthy`, `Late_blight`, `Leaf_mold` — read from
  `models/labels.json` at runtime, never hardcoded
- **Input:** 128×128 RGB, ImageNet mean/std normalization (same as
  training/validation)
- **Data:** 2,400 train / 600 val images (480 / 120 per class)
- **Validation accuracy (REAL, measured 1 Dec 2026): 0.8933 (536/600)**
  - Per-class F1: Healthy 0.9831, Bacterial_spot 0.9345,
    Leaf_mold 0.9077, Late_blight 0.8534, Early_blight 0.7901 (weakest)
  - Full numbers: `models/metrics.txt`
- **Checkpoint:** `models/model.pt` — trained 1 Dec 2026, do NOT retrain
  from here. `*.pt` is in `.gitignore`: **model.pt is never committed.**

## Run

From the `ml-leaf/` directory:

```bash
source ../.venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8001
```

First time setup (the venv already has torch; this adds the web deps):

```bash
../.venv/bin/pip install -r requirements.txt
```

## Endpoints

### `GET /health`

```bash
curl http://127.0.0.1:8001/health
```

```json
{"status": "ok", "model_loaded": true}
```

HTTP 503 with `{"status": "error", "model_loaded": false}` if the model
file is missing or failed to load.

### `GET /model-info`

```bash
curl http://127.0.0.1:8001/model-info
```

```json
{
  "classes": ["Bacterial_spot", "Early_blight", "Healthy", "Late_blight", "Leaf_mold"],
  "input_size": 128,
  "backbone": "mobilenet_v2"
}
```

### `POST /predict`

Multipart form, image file in the field named `image`:

```bash
curl -F "image=@leaf.jpg" http://127.0.0.1:8001/predict
```

```json
{
  "disease": "Healthy",
  "bangla_name": "সুস্থ পাতা",
  "confidence": 99.93,
  "severity": "low",
  "top3": [
    {"disease": "Healthy", "confidence": 99.93},
    {"disease": "Late_blight", "confidence": 0.03},
    {"disease": "Bacterial_spot", "confidence": 0.03}
  ]
}
```

- `confidence` is the softmax top-1 probability as a percentage (0–100).
- `bangla_name` and `severity` come from a small static map in the
  service (curated text, NOT model output):
  | disease | bangla_name | severity |
  |---|---|---|
  | Healthy | সুস্থ পাতা | low |
  | Bacterial_spot | ব্যাকটেরিয়াজনিত দাগ | medium |
  | Early_blight | আগাম ধ্বসা | medium |
  | Late_blight | নাবি ধ্বসা | high |
  | Leaf_mold | পাতার ছত্রাক | high |
- Non-image file or missing file → HTTP 400 with `{"error": "..."}`.

## Honest notes

- The model was trained on **lab photos** (PlantVillage-style: single
  leaf, plain background). Demo with clean leaf photos on a plain
  background; field photos with clutter, shadows, or multiple leaves
  will be less reliable.
- Early_blight is the weakest class (F1 0.7901): it is regularly
  confused with Late_blight and Leaf_mold. A low-confidence result
  (e.g. under ~60%) should be treated as uncertain.
- Only the disease label and confidence come from the CNN. The Bangla
  names and severity levels are curated static text.
- The 10-sample smoke test scored **9/10** (see `TEST-REPORT.md`) —
  that is a tiny sample, not a claim about real-world accuracy. The
  honest accuracy figure is the measured val accuracy above: 0.8933.

## Test

```bash
bash run-e2e-test.sh
```

Starts the server on port 8001, checks `/health` and `/model-info`,
predicts on all 10 photos in `../data/samples/`, tests the 400 cases,
restarts the server once and re-checks, then stops it. Full results in
`TEST-REPORT.md`; raw per-sample JSON in `test-predictions.json`.

## Future Scope

- **Advanced Matching — ML-based expert-farmer matching by crop type &
  dialect.** (Future scope only — not built here.)
