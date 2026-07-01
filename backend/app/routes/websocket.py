"""
routes/websocket.py — WebSocket endpoint for real-time dashboard updates.

Connect from React:
    const ws = new WebSocket("ws://localhost:8000/ws/dashboard");

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        // msg.type: "new_incident" | "incident_updated" | "incident_deleted"
        //           | "sos_alert" | "sos_updated" | "dashboard_ping"
        // msg.data: the payload
        console.log(msg);
    };

The server pushes messages automatically when:
    - A new incident is reported
    - An incident status changes
    - An SOS is triggered or updated
    - Every 30s: a heartbeat ping with live stats
"""
import asyncio
import json
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.services.websocket_manager import ws_manager
from app.models.incident import IncidentStatus

logger = logging.getLogger(__name__)
router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/dashboard")
async def dashboard_websocket(
    websocket: WebSocket,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Main dashboard WebSocket.
    Pushes live stats every 30 seconds and event-driven updates.
    """
    await ws_manager.connect(websocket, room="dashboard")

    # Send an initial welcome message with current snapshot
    try:
        active = await db["incidents"].count_documents(
            {"status": {"$in": [IncidentStatus.ACTIVE, IncidentStatus.RESPONDING]}}
        )
        active_sos = await db["sos"].count_documents({"status": "active"})

        await ws_manager.send_personal(websocket, {
            "type": "connected",
            "message": "Connected to SafeCity AI live feed",
            "data": {
                "activeIncidents": active,
                "activeSOS": active_sos,
                "connectedClients": ws_manager.active_connections("dashboard"),
                "serverTime": datetime.now(timezone.utc).isoformat(),
            },
        })
    except Exception as e:
        logger.error(f"WS init error: {e}")

    # Start a background ping task for this connection
    async def ping_loop():
        while True:
            await asyncio.sleep(30)
            try:
                active = await db["incidents"].count_documents(
                    {"status": {"$in": [IncidentStatus.ACTIVE, IncidentStatus.RESPONDING]}}
                )
                active_sos = await db["sos"].count_documents({"status": "active"})

                await ws_manager.send_personal(websocket, {
                    "type": "dashboard_ping",
                    "data": {
                        "activeIncidents": active,
                        "activeSOS": active_sos,
                        "connectedClients": ws_manager.active_connections("dashboard"),
                        "serverTime": datetime.now(timezone.utc).isoformat(),
                    },
                })
            except Exception:
                break  # Connection probably dead — let the main loop handle cleanup

    ping_task = asyncio.create_task(ping_loop())

    try:
        while True:
            # Keep the connection alive; also handle messages from client
            raw = await websocket.receive_text()
            try:
                msg = json.loads(raw)
                # Clients can send: { "type": "ping" } to check connection
                if msg.get("type") == "ping":
                    await ws_manager.send_personal(websocket, {"type": "pong"})
            except json.JSONDecodeError:
                pass  # Ignore malformed messages

    except WebSocketDisconnect:
        logger.info("Client disconnected from /ws/dashboard")
    except Exception as e:
        logger.error(f"WS error: {e}")
    finally:
        ping_task.cancel()
        ws_manager.disconnect(websocket, room="dashboard")
