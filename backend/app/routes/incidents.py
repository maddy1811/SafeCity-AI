"""
routes/incidents.py — Incident CRUD + map endpoints.

POST   /api/incidents          — Report new incident
GET    /api/incidents          — List (paginated, filterable)
GET    /api/incidents/map      — Lightweight list for map pins
GET    /api/incidents/{id}     — Single incident detail
PUT    /api/incidents/{id}     — Update incident
DELETE /api/incidents/{id}     — Delete (admin / owner only)
POST   /api/incidents/{id}/evidence — Upload evidence images
"""
from datetime import datetime, timezone
from typing import Optional, List

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.auth.jwt_handler import get_current_user
from app.database import get_db
from app.models.incident import (
    build_incident_document, serialize_incident,
    IncidentStatus, IncidentSeverity, IncidentCategory,
)
from app.schemas.incident import (
    CreateIncidentRequest, UpdateIncidentRequest,
    IncidentResponse, MapIncidentResponse,
)
from app.services.ai_service import categorize_incident
from app.services.websocket_manager import ws_manager
from app.utils.file_handler import save_multiple_uploads
from app.utils.response import success_response, created_response, paginated_response, error_response

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])


def _check_objectid(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid incident ID format.")


# ── Create Incident ────────────────────────────────────────────────────────

@router.post("", status_code=201)
async def create_incident(
    body: CreateIncidentRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Submit a new incident report.

    Frontend: POST /api/incidents
    Body: { title, description, category, severity, latitude, longitude, address }
    Auth: Bearer token required
    """
    # AI auto-tagging
    ai_result = await categorize_incident(body.title, body.description)

    doc = build_incident_document(
        title=body.title,
        description=body.description,
        category=body.category,
        severity=body.severity,
        latitude=body.latitude,
        longitude=body.longitude,
        address=body.address,
        reported_by=str(current_user["_id"]),
        ai_tag=ai_result.get("aiTag", body.category),
        ai_confidence=ai_result.get("confidence"),
    )

    result = await db["incidents"].insert_one(doc)
    doc["_id"] = result.inserted_id

    # Increment user's report count
    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$inc": {"reportsCount": 1}},
    )

    serialized = serialize_incident(doc)

    # Broadcast to WebSocket clients
    await ws_manager.broadcast_json({
        "type": "new_incident",
        "data": serialized,
    })

    return created_response(data=serialized, message="Incident reported successfully.")


# ── List Incidents ─────────────────────────────────────────────────────────

@router.get("")
async def list_incidents(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    List incidents with pagination and filters.

    Frontend: GET /api/incidents?page=1&limit=20&status=active&severity=high
    Auth: Optional
    """
    query: dict = {}

    if status:
        query["status"] = status
    if category:
        query["category"] = category
    if severity:
        query["severity"] = severity
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"address": {"$regex": search, "$options": "i"}},
        ]

    skip = (page - 1) * limit
    total = await db["incidents"].count_documents(query)

    cursor = (
        db["incidents"]
        .find(query)
        .sort("createdAt", -1)
        .skip(skip)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)
    items = [serialize_incident(d) for d in docs]

    return paginated_response(items=items, total=total, page=page, limit=limit)


# ── Map Endpoint ───────────────────────────────────────────────────────────

@router.get("/map")
async def get_map_incidents(
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Lightweight incident list for map pins.

    Frontend: GET /api/incidents/map
    Returns: [{ id, lat, lng, category, severity, status, title }]

    This matches what your React SafetyMap component expects.
    """
    query: dict = {}
    if status:
        query["status"] = status
    if severity:
        query["severity"] = severity

    projection = {
        "_id": 1, "latitude": 1, "longitude": 1,
        "category": 1, "severity": 1, "status": 1, "title": 1,
    }
    cursor = db["incidents"].find(query, projection).sort("createdAt", -1).limit(500)
    docs = await cursor.to_list(length=500)

    items = [
        {
            "id": str(d["_id"]),
            "lat": d["latitude"],
            "lng": d["longitude"],
            "category": d["category"],
            "severity": d["severity"],
            "status": d["status"],
            "title": d["title"],
        }
        for d in docs
    ]

    return success_response(data=items)


# ── Get Single Incident ────────────────────────────────────────────────────

@router.get("/{incident_id}")
async def get_incident(
    incident_id: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Get a single incident by ID.

    Frontend: GET /api/incidents/<id>
    """
    _check_objectid(incident_id)
    doc = await db["incidents"].find_one({"_id": ObjectId(incident_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found.")

    return success_response(data=serialize_incident(doc))


# ── Update Incident ────────────────────────────────────────────────────────

@router.put("/{incident_id}")
async def update_incident(
    incident_id: str,
    body: UpdateIncidentRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Update an incident (owner or admin).

    Frontend: PUT /api/incidents/<id>
    Body: { title?, description?, severity?, status?, address? }
    Auth: Bearer token required
    """
    _check_objectid(incident_id)
    doc = await db["incidents"].find_one({"_id": ObjectId(incident_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found.")

    # Authorization: only reporter or admin can update
    is_owner = str(doc.get("reportedBy")) == str(current_user["_id"])
    is_admin = current_user.get("role") in ("admin", "city_official", "emergency_responder")
    if not (is_owner or is_admin):
        raise HTTPException(status_code=403, detail="Not authorized to update this incident.")

    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    updates["updatedAt"] = datetime.now(timezone.utc)

    # If being resolved, stamp resolvedAt
    if updates.get("status") == IncidentStatus.RESOLVED and not doc.get("resolvedAt"):
        updates["resolvedAt"] = datetime.now(timezone.utc)

    await db["incidents"].update_one({"_id": ObjectId(incident_id)}, {"$set": updates})
    updated = await db["incidents"].find_one({"_id": ObjectId(incident_id)})
    serialized = serialize_incident(updated)

    # Broadcast status change
    await ws_manager.broadcast_json({"type": "incident_updated", "data": serialized})

    return success_response(data=serialized, message="Incident updated.")


# ── Delete Incident ────────────────────────────────────────────────────────

@router.delete("/{incident_id}")
async def delete_incident(
    incident_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Delete an incident (owner or admin only).

    Frontend: DELETE /api/incidents/<id>
    Auth: Bearer token required
    """
    _check_objectid(incident_id)
    doc = await db["incidents"].find_one({"_id": ObjectId(incident_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found.")

    is_owner = str(doc.get("reportedBy")) == str(current_user["_id"])
    is_admin = current_user.get("role") in ("admin", "city_official")
    if not (is_owner or is_admin):
        raise HTTPException(status_code=403, detail="Not authorized to delete this incident.")

    await db["incidents"].delete_one({"_id": ObjectId(incident_id)})

    # Decrement user's report count
    await db["users"].update_one(
        {"_id": current_user["_id"]},
        {"$inc": {"reportsCount": -1}},
    )

    await ws_manager.broadcast_json({"type": "incident_deleted", "data": {"id": incident_id}})

    return success_response(message="Incident deleted.")


# ── Upload Evidence ────────────────────────────────────────────────────────

@router.post("/{incident_id}/evidence")
async def upload_evidence(
    incident_id: str,
    files: List[UploadFile] = File(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Upload evidence images/videos for an incident.

    Frontend: POST /api/incidents/<id>/evidence
    Body: FormData with multiple "files" fields
    Auth: Bearer token required
    """
    _check_objectid(incident_id)
    doc = await db["incidents"].find_one({"_id": ObjectId(incident_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Incident not found.")

    paths = await save_multiple_uploads(files, subfolder="evidence")

    await db["incidents"].update_one(
        {"_id": ObjectId(incident_id)},
        {
            "$push": {"evidenceImages": {"$each": paths}},
            "$set": {"updatedAt": datetime.now(timezone.utc)},
        },
    )

    return success_response(
        data={"uploaded": paths, "count": len(paths)},
        message=f"{len(paths)} file(s) uploaded.",
    )
