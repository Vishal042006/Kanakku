from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from pydantic import BaseModel
from app.config import settings
import httpx

router = APIRouter(prefix="/api/voice", tags=["voice"])

class TranscribeResponse(BaseModel):
    transcript: str
    language: str
    confidence: float
    provider: str

class SynthesisRequest(BaseModel):
    text: str
    language: str = "en"

class SynthesisResponse(BaseModel):
    text: str
    language: str
    suggested_voice: str
    audio_base64: Optional[str] = None

@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(
    file: Optional[UploadFile] = File(None),
    language: str = Form("ta")
):
    # If Groq or OpenAI API key is set, call Whisper API
    if settings.GROQ_API_KEY and file:
        try:
            content = await file.read()
            async with httpx.AsyncClient() as client:
                files = {"file": (file.filename or "audio.webm", content, file.content_type or "audio/webm")}
                data = {"model": "whisper-large-v3", "language": language}
                headers = {"Authorization": f"Bearer {settings.GROQ_API_KEY}"}
                resp = await client.post("https://api.groq.com/openai/v1/audio/transcriptions", files=files, data=data, headers=headers, timeout=30.0)
                if resp.status_code == 200:
                    result = resp.json()
                    return TranscribeResponse(
                        transcript=result.get("text", ""),
                        language=language,
                        confidence=0.95,
                        provider="Groq Whisper v3"
                    )
                else:
                    raise HTTPException(
                        status_code=502,
                        detail=f"Whisper transcription provider error: {resp.status_code}"
                    )
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"Audio transcription error: {str(e)}"
            )

    # When no transcription provider key is configured, return explicit 503 error
    # instead of pretending audio was transcribed.
    raise HTTPException(
        status_code=503,
        detail="Audio transcription service is not configured. Set GROQ_API_KEY to enable Whisper audio transcription, or use in-browser speech recognition or text input."
    )

@router.post("/synthesize", response_model=SynthesisResponse)
async def synthesize_speech(req: SynthesisRequest):
    # Map language to standard Indian TTS voice hint
    voice_map = {
        "ta": "Tamil India (ta-IN)",
        "hi": "Hindi India (hi-IN)",
        "te": "Telugu India (te-IN)",
        "kn": "Kannada India (kn-IN)",
        "ml": "Malayalam India (ml-IN)",
        "en": "English India (en-IN)"
    }
    return SynthesisResponse(
        text=req.text,
        language=req.language,
        suggested_voice=voice_map.get(req.language, "en-IN"),
        audio_base64=None
    )
