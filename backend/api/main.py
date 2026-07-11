from fastapi import FastAPI, File, UploadFile, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time
import os
import shutil
import uuid

# Inject ffmpeg into PATH for pydub
import static_ffmpeg
static_ffmpeg.add_paths()

# Import custom modules
from services.audio_processor import process_audio
from services.speech_recognition import transcribe_and_align
from scoring.scoring_engine import calculate_score

app = FastAPI(title="Pronunciation Assessment API", version="1.0.0")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For production, change to specific domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/")
def read_root():
    return {"message": "Welcome to Pronunciation Assessment API"}

@app.post("/api/assess")
async def assess_pronunciation(audio: UploadFile = File(...)):
    start_time = time.time()
    
    # 1. Validate file extension/MIME
    allowed_extensions = {".mp3", ".wav", ".m4a", ".aac"}
    file_ext = os.path.splitext(audio.filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format. Supported formats: {', '.join(allowed_extensions)}"
        )
        
    # Generate temporary filename
    temp_id = str(uuid.uuid4())
    temp_input_path = os.path.join(UPLOAD_DIR, f"{temp_id}{file_ext}")
    processed_audio_path = os.path.join(UPLOAD_DIR, f"{temp_id}_processed.wav")
    
    try:
        # Save uploaded file to disk temporarily
        with open(temp_input_path, "wb") as buffer:
            shutil.copyfileobj(audio.file, buffer)
            
        # 2. Process audio (validate duration, convert to 16kHz mono WAV)
        audio_info = process_audio(temp_input_path, processed_audio_path)
        
        # 3. Transcribe, detect language and align with WhisperX
        transcription_data = transcribe_and_align(processed_audio_path)
        
        if transcription_data["language"] != "en":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Non-English audio detected. Please upload an English recording."
            )
            
        # 4. Run pronunciation scoring engine
        assessment_result = calculate_score(transcription_data)
        
        processing_time = time.time() - start_time
        assessment_result["processing_time"] = round(processing_time, 2)
        assessment_result["duration"] = round(audio_info["duration_seconds"], 2)
        
        return JSONResponse(content=assessment_result)
        
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Error processing audio: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing the audio."
        )
    finally:
        # DPDP Compliance: Always delete temporary files
        try:
            if os.path.exists(temp_input_path):
                os.remove(temp_input_path)
            if os.path.exists(processed_audio_path):
                os.remove(processed_audio_path)
        except OSError as e:
            print(f"Warning: Could not delete temp files immediately: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api.main:app", host="0.0.0.0", port=8000, reload=True)
