"""
schemas/user.py — Pydantic schemas for request validation and response serialization.

These are the shapes FastAPI validates before your business logic runs.
"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional
from datetime import datetime
from app.models.user import UserRole


# ── Request schemas (what the frontend sends) ──────────────────────────────

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    phone: Optional[str] = Field(None, pattern=r"^\+?[\d\s\-()]{7,15}$")
    role: Optional[UserRole] = UserRole.CITIZEN
    city: Optional[str] = Field(None, max_length=100)

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number")
        return v

    @field_validator("name")
    @classmethod
    def name_strip(cls, v: str) -> str:
        return v.strip()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r"^\+?[\d\s\-()]{7,15}$")
    city: Optional[str] = Field(None, max_length=100)

    model_config = {"extra": "forbid"}          # reject unknown fields


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)

    @field_validator("new_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not any(c.isdigit() for c in v):
            raise ValueError("New password must contain at least one number")
        return v


# ── Response schemas (what the API returns) ────────────────────────────────

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    role: str
    city: Optional[str] = None
    profileImage: Optional[str] = None
    isActive: bool
    isVerified: bool
    reportsCount: int
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int                             # seconds
    user: UserResponse


class MessageResponse(BaseModel):
    message: str
    success: bool = True
