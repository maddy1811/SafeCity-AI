"""
models/incident.py — MongoDB document shape for the incidents collection.
"""
from datetime import datetime, timezone
from typing import Optional, List
from enum import Enum


class IncidentCategory(str, Enum):
    THEFT = "theft"
    TRAFFIC = "traffic"
    SUSPICIOUS = "suspicious"
    VANDALISM = "vandalism"
    ASSAULT = "assault"
    FIRE = "fire"
    MEDICAL = "medical"
    OTHER = "other"


class IncidentSeverity(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class IncidentStatus(str, Enum):
    ACTIVE = "active"
    RESPONDING = "responding"
    RESOLVED = "resolved"
    CLOSED = "closed"


def build_incident_document(
    title: str,
    description: str,
    category: str,
    severity: str,
    latitude: float,
    longitude: float,
    address: str,
    reported_by: str,                           # user ObjectId as string
    evidence_images: Optional[List[str]] = None,
    ai_tag: Optional[str] = None,
    ai_confidence: Optional[float] = None,
) -> dict:
    return {
        "title": title,
        "description": description,
        "category": category,
        "severity": severity,
        "latitude": latitude,
        "longitude": longitude,
        "address": address,
        "status": IncidentStatus.ACTIVE,
        "evidenceImages": evidence_images or [],
        "aiTag": ai_tag,
        "aiConfidence": ai_confidence,
        "reportedBy": reported_by,
        "responders": [],
        "resolvedAt": None,
        "createdAt": datetime.now(timezone.utc),
        "updatedAt": datetime.now(timezone.utc),
    }


def serialize_incident(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "title": doc.get("title"),
        "description": doc.get("description"),
        "category": doc.get("category"),
        "severity": doc.get("severity"),
        "latitude": doc.get("latitude"),
        "longitude": doc.get("longitude"),
        "address": doc.get("address"),
        "status": doc.get("status"),
        "evidenceImages": doc.get("evidenceImages", []),
        "aiTag": doc.get("aiTag"),
        "aiConfidence": doc.get("aiConfidence"),
        "reportedBy": str(doc["reportedBy"]) if doc.get("reportedBy") else None,
        "responders": doc.get("responders", []),
        "resolvedAt": doc.get("resolvedAt").isoformat() if doc.get("resolvedAt") else None,
        "createdAt": doc.get("createdAt").isoformat() if doc.get("createdAt") else None,
        "updatedAt": doc.get("updatedAt").isoformat() if doc.get("updatedAt") else None,
    }
