import os
from flask import Flask, request, jsonify
from PIL import Image
import torch
from transformers import pipeline

app = Flask(__name__)

print("Loading ML Model... This might take a few minutes the first time to download.")
# Using a zero-shot image classification or a specific plant disease model
# A reliable one for plant diseases is linkan/plant-disease-classification (if available)
# Or we use a general ViT if we can't find a specific one. Let's use a known Hugging Face model for plant disease:
MODEL_NAME = "dima806/plant_diseases_classification"

try:
    classifier = pipeline("image-classification", model=MODEL_NAME)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    # Fallback to zero-shot if the specific model fails
    classifier = pipeline("image-classification", model="google/vit-base-patch16-224")

@app.route('/predict', methods=['POST'])
def predict():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'Empty filename'}), 400
        
    try:
        img = Image.open(file.stream).convert('RGB')
        
        # Make prediction
        results = classifier(img)
        
        # Results is a list of dicts: [{'label': 'Tomato___Bacterial_spot', 'score': 0.99}, ...]
        top_prediction = results[0]
        
        label = top_prediction['label']
        confidence = float(top_prediction['score']) * 100.0
        
        print(f"Prediction: {label} with confidence {confidence}%")
        
        # Optional: heuristic to reject non-plant images
        if confidence < 5.0:
            return jsonify({'error': f'Image unclear. Top guess: {label} ({confidence:.1f}%)'}), 400
            
        # Clean up label format (e.g., "Tomato___Bacterial_spot" -> "Tomato Bacterial Spot")
        clean_label = label.replace('___', ' ').replace('_', ' ').title()
        
        return jsonify({
            'disease': clean_label,
            'confidence': confidence,
            'raw_label': label
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
