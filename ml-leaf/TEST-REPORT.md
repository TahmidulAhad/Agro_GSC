# Test Report — Leaf-Disease Prediction Service

**Date:** 1 Dec 2026
**Service:** `ml-leaf/main.py` (FastAPI, uvicorn, port 8001)
**Model:** `ml-leaf/models/model.pt` — MobileNetV2, 5 classes, val accuracy 0.8933 (536/600)
**Test script:** `run-e2e-test.sh` (start → endpoints → 10 predictions → 400 cases → restart → stop)
**Raw per-sample JSON:** `test-predictions.json`

## 1. Endpoint outputs

### GET /health — HTTP 200

```json
{"status": "ok", "model_loaded": true}
```

### GET /model-info — HTTP 200

```json
{"classes": ["Bacterial_spot", "Early_blight", "Healthy", "Late_blight", "Leaf_mold"], "input_size": 128, "backbone": "mobilenet_v2"}
```

Classes are in the same index order as `models/labels.json`. ✓

## 2. Per-sample predictions (10 photos, `../data/samples/`)

True label taken from the filename. Confidence is the softmax top-1
probability as a percentage.

| File | True label | Predicted | Confidence | Severity | Correct? |
|---|---|---|---|---|---|
| Bacterial_spot_01.jpg | Bacterial_spot | Bacterial_spot | 99.53 | medium | ✅ |
| Bacterial_spot_02.jpg | Bacterial_spot | Bacterial_spot | 95.60 | medium | ✅ |
| Early_blight_01.jpg | Early_blight | Early_blight | 98.67 | medium | ✅ |
| Early_blight_02.jpg | Early_blight | Early_blight | 37.07 | medium | ✅ |
| Healthy_01.jpg | Healthy | Healthy | 99.93 | low | ✅ |
| Healthy_02.jpg | Healthy | Healthy | 97.55 | low | ✅ |
| Late_blight_01.jpg | Late_blight | Late_blight | 99.68 | high | ✅ |
| Late_blight_02.jpg | Late_blight | **Leaf_mold** | 77.80 | high | ❌ |
| Leaf_mold_01.jpg | Leaf_mold | Leaf_mold | 99.78 | high | ✅ |
| Leaf_mold_02.jpg | Leaf_mold | Leaf_mold | 99.97 | high | ✅ |

**Result: 9/10 correct.**

### The one miss

`Late_blight_02.jpg` → predicted **Leaf_mold** (77.80%). Full response:

```json
{"disease": "Leaf_mold", "bangla_name": "পাতার ছত্রাক", "confidence": 77.8, "severity": "high", "top3": [{"disease": "Leaf_mold", "confidence": 77.8}, {"disease": "Early_blight", "confidence": 12.78}, {"disease": "Late_blight", "confidence": 9.06}]}
```

The true class (Late_blight) was only 3rd at 9.06%. This is the known
weakness from `models/metrics.txt`: Late_blight / Leaf_mold /
Early_blight are visually similar and get confused with each other
(Late_blight F1 0.8534, Early_blight F1 0.7901).

### Low-confidence correct prediction

`Early_blight_02.jpg` was correct but only at 37.07% confidence:

```json
[{"disease": "Early_blight", "confidence": 37.07}, {"disease": "Late_blight", "confidence": 33.01}, {"disease": "Leaf_mold", "confidence": 25.91}]
```

Top-3 spread across all three blight/mold classes — the model was
barely sure. Low-confidence results should be treated as uncertain in
the app.

### Example full response (correct, Healthy_01.jpg)

```json
{"disease": "Healthy", "bangla_name": "সুস্থ পাতা", "confidence": 99.93, "severity": "low", "top3": [{"disease": "Healthy", "confidence": 99.93}, {"disease": "Late_blight", "confidence": 0.03}, {"disease": "Bacterial_spot", "confidence": 0.03}]}
```

## 3. Bad-input tests

| Case | Result |
|---|---|
| Non-image file (`text/plain` upload) | **HTTP 400** — `{"error": "invalid image file: could not decode as an image"}` ✅ |
| Missing file (empty POST, no `image` field) | **HTTP 400** — `{"error": "missing file: upload an image in the 'image' field"}` ✅ |

## 4. Restart test

1. Server stopped (port 8001 closed — `/health` unreachable). ✅
2. Server started fresh on port 8001.
3. `GET /health` → `{"status": "ok", "model_loaded": true}`, HTTP 200. ✅
4. One prediction after restart (`Early_blight_01.jpg`) → `Early_blight`,
   98.67%, bangla_name `আগাম ধ্বসা`, severity `medium`. ✅

The model loads cleanly at startup from a cold process.

## 5. Shutdown

Server stopped at the end of the test. Verified: no uvicorn process
running, port 8001 closed. **No server left running.**

## 6. Failures / deviations

- **1 of 10 samples misclassified** (Late_blight_02 → Leaf_mold).
  Consistent with the model's measured per-class weakness, not a
  service bug. Not hidden, not inflated: 9/10 on this tiny sample.
- **Early_blight_02 correct at only 37.07% confidence** — near-guess
  between the three blight/mold classes.
- **Environment quirk (not a service failure):** `/tmp` on this VM is
  wiped between shell sessions, and a backgrounded server started in
  one shell session was killed with it. The first restart attempt died
  for that reason. The full test was therefore re-run end-to-end inside
  a single script (`run-e2e-test.sh`) — all results above come from
  that one clean run, with identical per-sample confidences to the
  earlier partial run (deterministic inference). For repeat runs, use
  `run-e2e-test.sh`; do not rely on a server surviving across sessions.
- **`python-multipart` was missing** from the venv and from
  `requirements.txt` (FastAPI needs it for multipart uploads). Installed
  it and added it to `requirements.txt`. No other dependency changes.
- No other deviations. All three endpoints behave as specified; the
  model loads once at startup; class order comes from `labels.json`.
