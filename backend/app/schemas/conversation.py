from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field

class MessageBase(BaseModel):
    content: str
    sender: str = "user"
    audio_url: Optional[str] = None
    extracted_data: Optional[dict[str, Any]] = None

class MessageCreate(MessageBase):
    pass

class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ConversationCreate(BaseModel):
    title: Optional[str] = "New Consultation"
    language: str = "en"
    city: Optional[str] = "Chennai"

class ConversationResponse(BaseModel):
    id: str
    title: str
    language: str
    city: Optional[str] = "Chennai"
    created_at: datetime
    updated_at: datetime
    messages: list[MessageResponse] = []

    model_config = ConfigDict(from_attributes=True)

class ChatQueryRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    language: str = "en"
    city: Optional[str] = "Chennai"
    audio_base64: Optional[str] = None

class ChatQueryResponse(BaseModel):
    conversation_id: str
    user_message: MessageResponse
    assistant_message: MessageResponse
    extracted_data: Optional[dict[str, Any]] = None
    needs_followup: bool = False
    followup_question: Optional[str] = None
    analysis: Optional[dict[str, Any]] = None
