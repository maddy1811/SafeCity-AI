"""
models/sos.py — MongoDB document shape for the SOS (emergency) collection.
"""
from datetime import datetime, timezone
from typing import Optional, List
from enum import Enum


class SOSStatus(str, Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    DISPATCHED = "dispatched"
    RESOLVED = "resolved"
    FALSE_ALARM = "false_alarm"


def build_sos_document(
    user_id: str,
    latitude: float,
    longitude: float,
    address: Optional[str] = None,
    message: Optional[str] = None,
) -> dict:
    return {
        "user": user_id,
        "latitude": latitude,
        "longitude": longitude,
        "address": address,
        "message": message,
        "status": SOSStatus.ACTIVE,
        "responders": [],
        "dispatchedAt": None,
        "resolvedAt": None,
        "createdAt": datetime.now(timezone.utc),
        "updatedAt": datetime.now(timezone.utc),
    }


def serialize_sos(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "user": str(doc["user"]) if doc.get("user") else None,
        "latitude": doc.get("latitude"),
        "longitude": doc.get("longitude"),
        "address": doc.get("address"),
        "message": doc.get("message"),
        "status": doc.get("status"),
        "responders": doc.get("responders", []),
        "dispatchedAt": doc.get("dispatchedAt").isoformat() if doc.get("dispatchedAt") else None,
        "resolvedAt": doc.get("resolvedAt").isoformat() if doc.get("resolvedAt") else None,
        "createdAt": doc.get("createdAt").isoformat() if doc.get("createdAt") else None,
        "updatedAt": doc.get("updatedAt").isoformat() if doc.get("updatedAt") else None,
    }
