import os
import gc
from fastapi import HTTPException, status
from faster_whisper import WhisperModel

def transcribe_and_align(audio_path: str) -> dict:
    """
    Uses faster-whisper to transcribe audio, detect language, and get word-level timestamps.
    This eliminates PyAnnote/Torch dependencies to fit comfortably in Render's 512MB limit.
    """
    try:
        # Load the CTranslate2 whisper model directly (ultra lightweight)
        # We use "tiny" to support language detection, and int8 for minimal RAM.
        model = WhisperModel("tiny", device="cpu", compute_type="int8")
        
        # Transcribe with word-level timestamps enabled
        segments, info = model.transcribe(audio_path, beam_size=1, word_timestamps=True)
        
        detected_language = info.language
        
        if detected_language != "en":
            # Free memory and return early
            del model
            gc.collect()
            return {"language": detected_language, "segments": [], "word_segments": []}
            
        word_segments = []
        transcript_segments = []
        full_transcript_words = []
        
        # Process generator
        for segment in segments:
            transcript_segments.append({"text": segment.text})
            full_transcript_words.append(segment.text.strip())
            
            if segment.words:
                for word in segment.words:
                    word_segments.append({
                        "word": word.word.strip(),
                        "start": word.start,
                        "end": word.end,
                        "score": word.probability # Map probability to score for the engine
                    })
        
        full_transcript = " ".join(full_transcript_words)
        
        # Free memory immediately
        del model
        gc.collect()
        
        return {
            "language": detected_language,
            "transcript": full_transcript,
            "segments": transcript_segments,
            "word_segments": word_segments
        }
        
    except Exception as e:
        print(f"Error in speech recognition: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Speech processing failed: {str(e)}"
        )
