"""
schemas/incident.py — Pydantic schemas for incident request/response.
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from app.models.incident import IncidentCategory, IncidentSeverity, IncidentStatus


class CreateIncidentRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=10, max_length=2000)
    category: IncidentCategory
    severity: IncidentSeverity
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    address: str = Field(..., min_length=5, max_length=500)


class UpdateIncidentRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    description: Optional[str] = Field(None, min_length=10, max_length=2000)
    severity: Optional[IncidentSeverity] = None
    status: Optional[IncidentStatus] = None
    address: Optional[str] = None

    model_config = {"extra": "forbid"}


class IncidentResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    severity: str
    latitude: float
    longitude: float
    address: str
    status: str
    evidenceImages: List[str] = []
    aiTag: Optional[str] = None
    aiConfidence: Optional[float] = None
    reportedBy: Optional[str] = None
    responders: List[str] = []
    resolvedAt: Optional[str] = None
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class MapIncidentResponse(BaseModel):
    """Lightweight response for map pins — only the fields the frontend map needs."""
    id: str
    lat: float
    lng: float
    category: str
    severity: str
    status: str
    title: str


class PaginatedIncidentsResponse(BaseModel):
    items: List[IncidentResponse]
    total: int
    page: int
    limit: int
    pages: int
