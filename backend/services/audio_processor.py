import os
from pydub import AudioSegment
from fastapi import HTTPException, status

def process_audio(input_path: str, output_path: str) -> dict:
    """
    Validates audio duration (30-45s) and converts to 16kHz mono WAV.
    """
    try:
        # Load audio using pydub
        audio = AudioSegment.from_file(input_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not read audio file. It might be corrupted or in an unsupported format. {str(e)}"
        )
        
    duration_seconds = len(audio) / 1000.0
    
    # Validate duration constraints (30 to 45 seconds)
    if duration_seconds < 30.0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Audio is too short ({duration_seconds:.1f}s). Must be at least 30 seconds."
        )
        
    if duration_seconds > 45.0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Audio is too long ({duration_seconds:.1f}s). Must be at most 45 seconds."
        )
        
    # Convert to 16kHz, mono (required for optimal WhisperX processing)
    processed_audio = audio.set_frame_rate(16000).set_channels(1)
    
    try:
        processed_audio.export(output_path, format="wav")
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process and convert audio file."
        )
        
    return {
        "duration_seconds": duration_seconds,
        "format": "wav",
        "sample_rate": 16000,
        "channels": 1
    }
