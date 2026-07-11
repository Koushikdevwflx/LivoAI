def calculate_score(transcription_data: dict) -> dict:
    """
    Deterministic scoring engine.
    Starts at 100 points, deducts based on confidence, pauses, etc.
    Returns: score, transcript, mistakes, suggestions
    """
    score = 100
    mistakes = []
    
    transcript = transcription_data.get("transcript", "")
    word_segments = transcription_data.get("word_segments", [])
    
    if not word_segments:
        # If no words were detected or aligned
        return {
            "score": 0,
            "transcript": transcript,
            "mistakes": [{"word": "N/A", "confidence": 0, "reason": "No speech detected or aligned", "suggestion": "Speak clearly into the microphone."}],
            "suggestions": ["Please try recording again and speak clearly."]
        }

    previous_end = 0.0
    hesitations = 0
    
    for i, word_data in enumerate(word_segments):
        word = word_data.get("word", "").strip()
        if not word:
            continue
            
        confidence = word_data.get("score", 0.0)
        start = word_data.get("start", 0.0)
        end = word_data.get("end", 0.0)
        
        # 1. Low confidence
        if confidence < 0.6:
            score -= 3
            mistakes.append({
                "word": word,
                "confidence": round(confidence, 2),
                "reason": "Unclear pronunciation",
                "suggestion": "Try to enunciate this word more clearly."
            })
            
        # 2. Long pauses (e.g., > 1.5 seconds between words)
        if i > 0 and 'start' in word_data:
            pause_duration = start - previous_end
            if pause_duration > 1.5:
                score -= 2
                mistakes.append({
                    "word": "[Pause]",
                    "confidence": 1.0,
                    "reason": "Long pause detected",
                    "suggestion": "Try to speak more fluidly without long breaks."
                })
                
        # 3. Repeated words (simple heuristic)
        if i > 0 and word.lower() == word_segments[i-1].get("word", "").strip().lower():
            score -= 2
            mistakes.append({
                "word": word,
                "confidence": round(confidence, 2),
                "reason": "Repeated word",
                "suggestion": "Avoid repeating words unnecessarily."
            })
            
        # 4. Unclear alignment (missing timestamps)
        if 'start' not in word_data or 'end' not in word_data:
            score -= 2
            mistakes.append({
                "word": word,
                "confidence": round(confidence, 2),
                "reason": "Unclear word timing",
                "suggestion": "Speak at a steady pace."
            })
            
        # 5. Hesitations (filler words)
        fillers = {"um", "uh", "like", "you know", "ah"}
        if word.lower() in fillers:
            hesitations += 1
            
        if 'end' in word_data:
            previous_end = end
            
    # Deduct for too many hesitations
    if hesitations > 2:
        score -= 3
        mistakes.append({
            "word": "[Hesitations]",
            "confidence": 1.0,
            "reason": "Too many hesitations or filler words",
            "suggestion": "Try to reduce the use of filler words like 'um' or 'uh'."
        })
        
    # Skipped words are harder to detect without a reference text.
    # The requirement is just audio upload without a reference transcript.
    # We will assume "skipped words" logic applies if there are unnaturally short segments or we skip it for now.
    
    # Clamp score
    score = max(0, min(100, score))
    
    # Global suggestions
    suggestions = []
    if score >= 90:
        suggestions.append("Excellent pronunciation and fluency! Keep it up.")
    elif score >= 70:
        suggestions.append("Good effort. Work on reducing pauses and enunciating tricky words.")
    else:
        suggestions.append("Focus on speaking clearly, at a steady pace, and practice commonly mispronounced words.")
        
    # Calculate speaking speed (words per minute)
    # Total duration is from first word start to last word end
    if len(word_segments) > 0 and 'end' in word_segments[-1] and 'start' in word_segments[0]:
        speaking_duration_minutes = (word_segments[-1]['end'] - word_segments[0]['start']) / 60.0
        if speaking_duration_minutes > 0:
            wpm = round(len(word_segments) / speaking_duration_minutes)
        else:
            wpm = 0
    else:
        wpm = 0

    return {
        "score": score,
        "transcript": transcript,
        "mistakes": mistakes,
        "suggestions": suggestions,
        "speaking_speed": f"{wpm} wpm"
    }
