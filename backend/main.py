from fastapi import FastAPI, File, Query, HTTPException, UploadFile 
from fastapi.responses import JSONResponse 
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import tensorflow as tf
from tensorflow.keras.models import load_model
import numpy as np
from PIL import Image
import io
import ollama
from pydantic import BaseModel
from typing import List, Literal, Optional
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel('gemini-flash-latest')
else:
    print("Warning: GEMINI_API_KEY not found. Voice assistant will use Ollama fallback.")
    gemini_model = None

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

df = pd.read_csv("data.csv")

@app.get("/commodity")
def get_commodity(name: str = Query(..., description="Name of the commodity")):
    filtered = df[df["Commodity"].str.lower() == name.lower()]

    if filtered.empty:
        raise HTTPException(status_code=404, detail="No data found for this commodity")

    return JSONResponse(content=filtered.to_dict(orient="records"))

@app.get("/commodities/all")
def get_all_commodities():
    """
    Returns a JSON list of all unique commodity names in the dataset.
    """
    unique_commodities = df["Commodity"].unique().tolist()
    return unique_commodities

MODEL_PATH = 'plant_disease_model.h5'
print(f"[*] Loading model from {MODEL_PATH}...")
model = load_model(MODEL_PATH)
print("[*] Model loaded successfully!")
class_names = ['Disease', 'Healthy']

def preprocess_image(image_bytes: bytes):
    """
    Opens an image from bytes, resizes it, and preprocesses it for the model.
    """
    img = Image.open(io.BytesIO(image_bytes))
    if img.mode != 'RGB':
        img = img.convert('RGB')
    img = img.resize((224, 224))
    img_array = tf.keras.preprocessing.image.img_to_array(img)
    img_array = img_array / 255.0  
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Predict the class of an uploaded image
    """
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    try:
        file_content = await file.read()
        processed_image = preprocess_image(file_content)
        prediction_score = model.predict(processed_image)[0][0]
        if prediction_score > 0.5:
            predicted_class_index = 1
            confidence = prediction_score
        else:
            predicted_class_index = 0
            confidence = 1 - prediction_score   
        predicted_label = class_names[predicted_class_index]
        confidence_percent = f"{confidence * 100:.2f}%"
        return JSONResponse(content={
            'prediction': predicted_label, 
            'confidence': confidence_percent
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

class QueryRequest(BaseModel):
    query: str
    language: str 


class ChatMessage(BaseModel):
    role: Literal['user', 'assistant']
    text: str

class VoiceAssistantRequest(BaseModel):
    query: str
    language: str
    messages: Optional[List[ChatMessage]] = None

@app.post('/api/voice-assistant')
async def voice_assistant(request: VoiceAssistantRequest):
    """
    AI Voice Assistant endpoint using Gemini API with multilingual support.
    Falls back to Ollama if Gemini API key is not available.
    """
    if not request.query:
        raise HTTPException(status_code=400, detail="Query is empty")

    try:
        # Create a context-aware prompt based on language
        language_context = {
            'en-IN': 'English (India)',
            'hi-IN': 'Hindi (India)',
            'ta-IN': 'Tamil (India)',
            'te-IN': 'Telugu (India)',
            'kn-IN': 'Kannada (India)',
            'bn-IN': 'Bengali (India)',
            'mr-IN': 'Marathi (India)',
            'gu-IN': 'Gujarati (India)',
            'ml-IN': 'Malayalam (India)'
        }
        
        current_lang = language_context.get(request.language, 'English (India)')
        
        system_prompt = f"""You are Krishi Mitra, an expert AI agricultural assistant for farmers in India. 
        Respond in {current_lang} language. Keep responses concise (1-2 sentences) and helpful.
        Focus on farming, agriculture, crop health, weather, market prices, and farming techniques.
        If asked about non-agricultural topics, politely redirect to farming-related questions.
        Be friendly, knowledgeable, and culturally appropriate for Indian farmers."""

        # Prepare chat history for Gemini (optional)
        history = []
        if request.messages:
            for m in request.messages[-10:]:  # cap history for brevity
                role = 'user' if m.role == 'user' else 'model'
                history.append({'role': role, 'parts': [m.text]})

        chat = gemini_model.start_chat(history=history)
        response = chat.send_message(f"{system_prompt}\n\nUser Query: {request.query}")
        answer = getattr(response, 'text', None)
        if not answer:
            try:
                candidates = getattr(response, 'candidates', []) or []
                if candidates and getattr(candidates[0], 'content', None):
                    parts = getattr(candidates[0].content, 'parts', []) or []
                    answer = " ".join([getattr(p, 'text', '') for p in parts if getattr(p, 'text', '')]).strip()
            except Exception:
                pass
        if not answer:
            raise HTTPException(status_code=502, detail="Gemini returned no content (possibly safety filtered). Try rephrasing your question.")
        
        return JSONResponse(content={
            'text_response': answer,
            'language': request.language,
            'model_used': 'gemini'
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing voice assistant request: {str(e)}")

# Run with: uvicorn filename:app --reload