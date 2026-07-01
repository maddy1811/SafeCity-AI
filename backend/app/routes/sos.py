"""
routes/sos.py — Emergency SOS endpoints.

POST /api/sos           — Trigger SOS
GET  /api/sos/active    — List active SOS alerts (for responders/officials)
GET  /api/sos/my        — Current user's SOS history
PUT  /api/sos/{id}      — Update SOS status (dispatched, resolved, etc.)
"""
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.auth.jwt_handler import get_current_user
from app.database import get_db
from app.models.sos import build_sos_document, serialize_sos, SOSStatus
from app.models.user import UserRole
from app.schemas.sos import CreateSOSRequest, UpdateSOSRequest
from app.services.websocket_manager import ws_manager
from app.utils.response import success_response, created_response, paginated_response

router = APIRouter(prefix="/api/sos", tags=["Emergency SOS"])


def _check_objectid(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid SOS ID.")


# ── Trigger SOS ────────────────────────────────────────────────────────────

@router.post("", status_code=201)
async def create_sos(
    body: CreateSOSRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Trigger an emergency SOS.

    Frontend: POST /api/sos
    Body: { latitude, longitude, address?, message? }
    Auth: Bearer token required

    Immediately broadcasts to all /ws/dashboard clients so dispatchers
    see the alert in real time.
    """
    doc = build_sos_document(
        user_id=str(current_user["_id"]),
        latitude=body.latitude,
        longitude=body.longitude,
        address=body.address,
        message=body.message,
    )
    result = await db["sos"].insert_one(doc)
    doc["_id"] = result.inserted_id
    serialized = serialize_sos(doc)

    # Broadcast SOS alert
    await ws_manager.broadcast_json({
        "type": "sos_alert",
        "priority": "critical",
        "data": {
            **serialized,
            "userName": current_user.get("name"),
            "userPhone": current_user.get("phone"),
        },
    })

    return created_response(data=serialized, message="SOS alert sent. Help is on the way.")


# ── List Active SOS ────────────────────────────────────────────────────────

@router.get("/active")
async def get_active_sos(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    List all active/acknowledged SOS alerts.

    Frontend: GET /api/sos/active
    Auth: Bearer token required (responders/officials)
    """
    # Only officials and responders can see all SOS; citizens see only their own
    role = current_user.get("role")
    if role in (UserRole.OFFICIAL, UserRole.RESPONDER, UserRole.ADMIN):
        query = {"status": {"$in": [SOSStatus.ACTIVE, SOSStatus.ACKNOWLEDGED, SOSStatus.DISPATCHED]}}
    else:
        query = {
            "user": str(current_user["_id"]),
            "status": {"$in": [SOSStatus.ACTIVE, SOSStatus.ACKNOWLEDGED, SOSStatus.DISPATCHED]},
        }

    skip = (page - 1) * limit
    total = await db["sos"].count_documents(query)
    cursor = db["sos"].find(query).sort("createdAt", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(limit)
    items = [serialize_sos(d) for d in docs]

    return paginated_response(items=items, total=total, page=page, limit=limit)


# ── My SOS History ─────────────────────────────────────────────────────────

@router.get("/my")
async def get_my_sos(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Get the current user's SOS history.

    Frontend: GET /api/sos/my
    Auth: Bearer token required
    """
    cursor = db["sos"].find({"user": str(current_user["_id"])}).sort("createdAt", -1).limit(20)
    docs = await cursor.to_list(20)
    return success_response(data=[serialize_sos(d) for d in docs])


# ── Update SOS ─────────────────────────────────────────────────────────────

@router.put("/{sos_id}")
async def update_sos(
    sos_id: str,
    body: UpdateSOSRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Update SOS status (for dispatchers/responders).

    Frontend: PUT /api/sos/<id>
    Body: { status: "dispatched"|"resolved"|"false_alarm", responder_id? }
    Auth: Bearer token required
    """
    _check_objectid(sos_id)
    doc = await db["sos"].find_one({"_id": ObjectId(sos_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="SOS not found.")

    updates: dict = {
        "status": body.status,
        "updatedAt": datetime.now(timezone.utc),
    }

    if body.status == SOSStatus.DISPATCHED and not doc.get("dispatchedAt"):
        updates["dispatchedAt"] = datetime.now(timezone.utc)

    if body.status in (SOSStatus.RESOLVED, SOSStatus.FALSE_ALARM) and not doc.get("resolvedAt"):
        updates["resolvedAt"] = datetime.now(timezone.utc)

    # Add responder if provided
    push_ops = {}
    if body.responder_id:
        push_ops["responders"] = body.responder_id

    update_doc = {"$set": updates}
    if push_ops:
        update_doc["$addToSet"] = push_ops

    await db["sos"].update_one({"_id": ObjectId(sos_id)}, update_doc)
    updated = await db["sos"].find_one({"_id": ObjectId(sos_id)})
    serialized = serialize_sos(updated)

    # Broadcast status update
    await ws_manager.broadcast_json({"type": "sos_updated", "data": serialized})

    return success_response(data=serialized, message=f"SOS status updated to {body.status}.")
