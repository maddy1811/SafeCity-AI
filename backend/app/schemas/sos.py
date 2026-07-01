"""
schemas/sos.py — Pydantic schemas for SOS request/response.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from app.models.sos import SOSStatus


class CreateSOSRequest(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    address: Optional[str] = None
    message: Optional[str] = Field(None, max_length=500)


class UpdateSOSRequest(BaseModel):
    status: SOSStatus
    responder_id: Optional[str] = None         # add a responder to the SOS

    model_config = {"extra": "forbid"}


class SOSResponse(BaseModel):
    id: str
    user: Optional[str] = None
    latitude: float
    longitude: float
    address: Optional[str] = None
    message: Optional[str] = None
    status: str
    responders: List[str] = []
    dispatchedAt: Optional[str] = None
    resolvedAt: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None
