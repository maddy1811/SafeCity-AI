"""
routes/auth.py — Authentication endpoints.

POST /api/auth/register  — Create account
POST /api/auth/login     — Get JWT token
GET  /api/auth/profile   — Get current user (protected)
PUT  /api/auth/profile   — Update profile (protected)
PUT  /api/auth/password  — Change password (protected)
"""
import os
from datetime import datetime, timezone
from typing import Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.auth.hashing import hash_password, verify_password
from app.auth.jwt_handler import create_access_token, get_current_user
from app.config import settings
from app.database import get_db
from app.models.user import build_user_document, serialize_user
from app.schemas.user import (
    RegisterRequest, LoginRequest, UpdateProfileRequest,
    ChangePasswordRequest, TokenResponse, UserResponse, MessageResponse,
)
from app.utils.file_handler import save_upload, ALLOWED_IMAGE_TYPES
from app.utils.response import success_response, created_response, error_response

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


# ── Register ───────────────────────────────────────────────────────────────

@router.post("/register", status_code=201)
async def register(body: RegisterRequest, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    Create a new user account.

    - Validates email uniqueness
    - Hashes password with bcrypt
    - Returns JWT token immediately (no email confirmation in v1)

    Frontend usage:
        POST /api/auth/register
        Body: { name, email, password, phone?, role?, city? }
        Returns: { access_token, user, ... }
    """
    # Check email uniqueness
    existing = await db["users"].find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # Build and insert user document
    user_doc = build_user_document(
        name=body.name,
        email=body.email,
        hashed_password=hash_password(body.password),
        phone=body.phone,
        role=body.role,
        city=body.city,
    )
    result = await db["users"].insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    # Issue token immediately
    token = create_access_token({"sub": str(result.inserted_id), "email": body.email.lower()})

    return created_response(
        data={
            "access_token": token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": serialize_user(user_doc),
        },
        message="Account created successfully",
    )


# ── Login ──────────────────────────────────────────────────────────────────

@router.post("/login")
async def login(body: LoginRequest, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    Authenticate and return a JWT access token.

    Frontend usage:
        POST /api/auth/login
        Body: { email, password }
        Returns: { access_token, user, ... }

    Store `access_token` in localStorage/context.
    Send it as: Authorization: Bearer <token>
    """
    user = await db["users"].find_one({"email": body.email.lower()})

    # Use the same error for both "not found" and "wrong password"
    # to prevent email enumeration attacks
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user.get("isActive", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Contact support.",
        )

    token = create_access_token({"sub": str(user["_id"]), "email": user["email"]})

    return success_response(
        data={
            "access_token": token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": serialize_user(user),
        },
        message="Login successful",
    )


# ── Get Profile ────────────────────────────────────────────────────────────

@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """
    Return the authenticated user's profile.

    Frontend usage:
        GET /api/auth/profile
        Headers: { Authorization: "Bearer <token>" }
    """
    return success_response(data=serialize_user(current_user))


# ── Update Profile ─────────────────────────────────────────────────────────

@router.put("/profile")
async def update_profile(
    body: UpdateProfileRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Update name, phone, city.

    Frontend usage:
        PUT /api/auth/profile
        Headers: { Authorization: "Bearer <token>" }
        Body: { name?, phone?, city? }
    """
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update.")

    updates["updatedAt"] = datetime.now(timezone.utc)

    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$set": updates},
    )

    updated_user = await db["users"].find_one({"_id": current_user["_id"]})
    return success_response(data=serialize_user(updated_user), message="Profile updated.")


# ── Upload Avatar ──────────────────────────────────────────────────────────

@router.post("/profile/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Upload a profile image.

    Frontend usage:
        POST /api/auth/profile/avatar
        Body: FormData with field "file"
    """
    path = await save_upload(file, subfolder="avatars", allowed_types=ALLOWED_IMAGE_TYPES)

    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$set": {"profileImage": path, "updatedAt": datetime.now(timezone.utc)}},
    )

    return success_response(data={"profileImage": path}, message="Avatar updated.")


# ── Change Password ────────────────────────────────────────────────────────

@router.put("/password")
async def change_password(
    body: ChangePasswordRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Change the authenticated user's password.

    Frontend usage:
        PUT /api/auth/password
        Body: { current_password, new_password }
    """
    if not verify_password(body.current_password, current_user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$set": {
            "password": hash_password(body.new_password),
            "updatedAt": datetime.now(timezone.utc),
        }},
    )
    return success_response(message="Password changed successfully.")
