"""
services/websocket_manager.py — WebSocket connection manager.

Maintains a registry of active WebSocket connections and broadcasts
events to all connected clients.

Usage:
    from app.services.websocket_manager import ws_manager

    # In your route:
    await ws_manager.broadcast_json({"type": "new_incident", "data": {...}})
"""
import json
import logging
from typing import Dict, List
from fastapi import WebSocket

logger = logging.getLogger(__name__)


class ConnectionManager:
    def __init__(self):
        # Maps room_name -> list of active WebSocket connections
        self._rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str = "dashboard"):
        """Accept and register a new WebSocket connection."""
        await websocket.accept()
        if room not in self._rooms:
            self._rooms[room] = []
        self._rooms[room].append(websocket)
        logger.info(f"WS connected — room: {room} | total: {len(self._rooms[room])}")

    def disconnect(self, websocket: WebSocket, room: str = "dashboard"):
        """Remove a disconnected WebSocket from the registry."""
        if room in self._rooms:
            self._rooms[room] = [ws for ws in self._rooms[room] if ws != websocket]
            logger.info(f"WS disconnected — room: {room} | remaining: {len(self._rooms[room])}")

    async def broadcast_json(self, data: dict, room: str = "dashboard"):
        """
        Send a JSON message to all active connections in a room.
        Dead connections are silently removed.
        """
        if room not in self._rooms:
            return

        dead = []
        for ws in self._rooms[room]:
            try:
                await ws.send_text(json.dumps(data, default=str))
            except Exception:
                dead.append(ws)

        # Clean up dead connections
        for ws in dead:
            self._rooms[room].remove(ws)

    async def send_personal(self, websocket: WebSocket, data: dict):
        """Send a message to a single WebSocket connection."""
        try:
            await websocket.send_text(json.dumps(data, default=str))
        except Exception as e:
            logger.warning(f"Failed to send personal WS message: {e}")

    def active_connections(self, room: str = "dashboard") -> int:
        return len(self._rooms.get(room, []))


# Singleton — import this wherever you need to broadcast
ws_manager = ConnectionManager()
