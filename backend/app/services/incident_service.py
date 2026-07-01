from datetime import datetime, timezone
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.models.incident import (
    build_incident_document,
    serialize_incident,
    IncidentStatus,
)
from app.services.ai_service import categorize_incident
from app.services.websocket_manager import ws_manager


class IncidentService:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db

    async def create_incident(self, body, current_user):
        ai_result = await categorize_incident(
            body.title,
            body.description,
        )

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

        result = await self.db["incidents"].insert_one(doc)
        doc["_id"] = result.inserted_id

        await self.db["users"].update_one(
            {"_id": current_user["_id"]},
            {"$inc": {"reportsCount": 1}},
        )

        serialized = serialize_incident(doc)

        await ws_manager.broadcast_json({
            "type": "new_incident",
            "data": serialized,
        })

        return serialized