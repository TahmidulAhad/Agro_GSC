"""Train a tomato leaf-disease classifier for Agro_GSC (SDP-2).

Model: torchvision MobileNetV2, IMAGENET1K_V2 pretrained weights, backbone
FROZEN, classifier replaced with Dropout(0.2) + Linear(1280, 5).
Classes (index order = ImageFolder alphabetical order):
  Bacterial_spot, Early_blight, Healthy, Late_blight, Leaf_mold
Data: data/train/<Class>/ (480/class), data/val/<Class>/ (120/class).
Saves the best-val-accuracy checkpoint to ml-leaf/models/model.pt.

Run: .venv/bin/python ml-leaf/training/train.py
Log: ml-leaf/models/training_log.txt (redirect stdout there).
"""
import json
import os
import random
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms
from torchvision.models import MobileNet_V2_Weights

SEED = 42
IMG_SIZE = 128
BATCH_SIZE = 16
EPOCHS = 6
LR = 1e-3
NUM_CLASSES = 5
NUM_WORKERS = 0  # tight-RAM VM: no extra loader processes

ROOT = Path(__file__).resolve().parents[2]  # ~/workspace/agro-gsc-leaf-ml
DATA = ROOT / "data"
MODELS_DIR = ROOT / "ml-leaf" / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def set_seed(seed=SEED):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)


def build_model():
    weights = MobileNet_V2_Weights.IMAGENET1K_V2
    model = models.mobilenet_v2(weights=weights)
    for param in model.features.parameters():
        param.requires_grad = False
    in_features = model.classifier[1].in_features  # 1280
    model.classifier = nn.Sequential(
        nn.Dropout(p=0.2),
        nn.Linear(in_features, NUM_CLASSES),
    )
    return model


def evaluate(model, loader, device, criterion):
    model.eval()
    total_loss, correct, total = 0.0, 0, 0
    all_true, all_pred = [], []
    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            total_loss += criterion(outputs, labels).item() * labels.size(0)
            preds = outputs.argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)
            all_true.extend(labels.cpu().tolist())
            all_pred.extend(preds.cpu().tolist())
    return total_loss / total, correct / total, all_true, all_pred


def main():
    set_seed()
    torch.set_num_threads(2)
    device = torch.device("cpu")
    t0 = time.time()
    print(f"device={device} threads={torch.get_num_threads()} seed={SEED}", flush=True)
    print(f"img_size={IMG_SIZE} batch={BATCH_SIZE} epochs={EPOCHS} lr={LR}", flush=True)

    train_tf = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])
    val_tf = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])

    train_ds = datasets.ImageFolder(DATA / "train", transform=train_tf)
    val_ds = datasets.ImageFolder(DATA / "val", transform=val_tf)
    classes = train_ds.classes
    assert classes == val_ds.classes, "train/val class mismatch"
    print(f"classes (index order): {classes}", flush=True)
    print(f"train={len(train_ds)} val={len(val_ds)}", flush=True)

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True,
                              num_workers=NUM_WORKERS)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False,
                            num_workers=NUM_WORKERS)

    model = build_model().to(device)
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    total_params = sum(p.numel() for p in model.parameters())
    print(f"model=mobilenet_v2 frozen backbone, trainable params={trainable} / {total_params}", flush=True)

    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(
        (p for p in model.parameters() if p.requires_grad), lr=LR)

    best_val_acc = 0.0
    best_state = None
    best_epoch = -1
    history = []

    for epoch in range(1, EPOCHS + 1):
        model.train()
        run_loss, run_correct, run_total = 0.0, 0, 0
        epoch_t0 = time.time()
        for i, (images, labels) in enumerate(train_loader, 1):
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            run_loss += loss.item() * labels.size(0)
            run_correct += (outputs.argmax(1) == labels).sum().item()
            run_total += labels.size(0)
            if i % 50 == 0:
                print(f"  epoch {epoch} batch {i}/{len(train_loader)} "
                      f"loss={run_loss / run_total:.4f} "
                      f"acc={run_correct / run_total:.4f}", flush=True)
        train_loss = run_loss / run_total
        train_acc = run_correct / run_total
        val_loss, val_acc, _, _ = evaluate(model, val_loader, device, criterion)
        epoch_secs = time.time() - epoch_t0
        print(f"epoch {epoch}/{EPOCHS} train_loss={train_loss:.4f} "
              f"train_acc={train_acc:.4f} val_loss={val_loss:.4f} "
              f"val_acc={val_acc:.4f} ({epoch_secs:.0f}s)", flush=True)
        history.append({"epoch": epoch, "train_loss": train_loss,
                        "train_acc": train_acc, "val_loss": val_loss,
                        "val_acc": val_acc})
        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_epoch = epoch
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
            print(f"  new best val_acc={best_val_acc:.4f} (epoch {epoch})", flush=True)

    wall_secs = time.time() - t0
    print(f"best val_acc={best_val_acc:.4f} at epoch {best_epoch}", flush=True)
    print(f"wall_clock_seconds={wall_secs:.1f} ({wall_secs / 60:.1f} min)", flush=True)

    checkpoint = {
        "state_dict": best_state,
        "classes": classes,
        "input_size": IMG_SIZE,
        "backbone": "mobilenet_v2",
        "num_classes": NUM_CLASSES,
        "head": "linear",
    }
    torch.save(checkpoint, MODELS_DIR / "model.pt")
    print(f"saved {MODELS_DIR / 'model.pt'}", flush=True)

    # Per-class metrics on val with the best checkpoint.
    model.load_state_dict(best_state)
    _, _, y_true, y_pred = evaluate(model, val_loader, device, criterion)
    from sklearn.metrics import classification_report, confusion_matrix
    report = classification_report(y_true, y_pred, target_names=classes,
                                   digits=4, zero_division=0)
    cm = confusion_matrix(y_true, y_pred)
    print("\n=== VAL classification report (best checkpoint) ===", flush=True)
    print(report, flush=True)
    print("=== VAL confusion matrix (rows=true, cols=pred) ===", flush=True)
    print("classes: " + str(classes), flush=True)
    for row in cm:
        print(" ".join(f"{v:4d}" for v in row), flush=True)

    metrics = {
        "backbone": "mobilenet_v2",
        "head": "linear",
        "fallback_used": False,
        "train_size": len(train_ds),
        "val_size": len(val_ds),
        "classes": classes,
        "epochs": EPOCHS,
        "batch_size": BATCH_SIZE,
        "image_size": IMG_SIZE,
        "lr": LR,
        "seed": SEED,
        "best_val_accuracy": best_val_acc,
        "best_epoch": best_epoch,
        "wall_clock_seconds": round(wall_secs, 1),
        "history": history,
        "classification_report": report,
        "confusion_matrix": cm.tolist(),
    }
    with open(MODELS_DIR / "metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"saved {MODELS_DIR / 'metrics.json'}", flush=True)


if __name__ == "__main__":
    main()
