"""
models/user.py — MongoDB document shape for the users collection.

These are not ORM models — they define what gets stored in MongoDB.
We use plain dicts for Motor operations, but these classes document the structure.
"""
from datetime import datetime, timezone
from typing import Optional
from enum import Enum


class UserRole(str, Enum):
    CITIZEN = "citizen"
    OFFICIAL = "city_official"
    RESPONDER = "emergency_responder"
    ADMIN = "admin"


def build_user_document(
    name: str,
    email: str,
    hashed_password: str,
    phone: Optional[str] = None,
    role: str = UserRole.CITIZEN,
    city: Optional[str] = None,
    profile_image: Optional[str] = None,
) -> dict:
    """
    Build a new user document ready for MongoDB insertion.
    Always call this instead of building the dict manually — ensures consistent shape.
    """
    return {
        "name": name,
        "email": email.lower().strip(),
        "password": hashed_password,        # bcrypt hash — NEVER plain text
        "phone": phone,
        "role": role,
        "city": city,
        "profileImage": profile_image,
        "isActive": True,
        "isVerified": False,
        "reportsCount": 0,
        "createdAt": datetime.now(timezone.utc),
        "updatedAt": datetime.now(timezone.utc),
    }


def serialize_user(user: dict) -> dict:
    """
    Convert a MongoDB user document to a safe API response.
    Strips the hashed password and converts ObjectId to string.
    """
    return {
        "id": str(user["_id"]),
        "name": user.get("name"),
        "email": user.get("email"),
        "phone": user.get("phone"),
        "role": user.get("role", UserRole.CITIZEN),
        "city": user.get("city"),
        "profileImage": user.get("profileImage"),
        "isActive": user.get("isActive", True),
        "isVerified": user.get("isVerified", False),
        "reportsCount": user.get("reportsCount", 0),
        "createdAt": user.get("createdAt").isoformat() if user.get("createdAt") else None,
        "updatedAt": user.get("updatedAt").isoformat() if user.get("updatedAt") else None,
    }
