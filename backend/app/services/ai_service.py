"""
services/ai_service.py — AI analysis service.

Currently returns rule-based analysis as a placeholder.
Replace the internals with YOLO / Gemini calls without changing
the function signatures — routes will keep working.
"""
import logging
import random
from typing import Optional

logger = logging.getLogger(__name__)


async def analyze_image(image_path: str) -> dict:
    """
    Analyze an image for safety threats.

    Currently: rule-based stub.
    Later: replace with YOLO object detection + Gemini description.

    Returns:
        {
            "objectsDetected": ["person", "weapon"],
            "confidence": [0.92, 0.87],
            "severity": "critical",
            "description": "...",
            "aiTag": "Armed individual detected"
        }
    """
    # ── STUB: Replace this block with real YOLO inference ──────────────────
    # Example (when uncommented with proper setup):
    #
    # from ultralytics import YOLO
    # model = YOLO("yolov8n.pt")
    # results = model(image_path)
    # objects = [model.names[int(c)] for c in results[0].boxes.cls]
    # confidences = results[0].boxes.conf.tolist()
    # ───────────────────────────────────────────────────────────────────────

    # Simulated detection for now
    possible_detections = [
        {"objects": ["fire", "smoke"], "severity": "critical", "tag": "Fire hazard detected"},
        {"objects": ["person", "suspicious_bag"], "severity": "high", "tag": "Unattended bag"},
        {"objects": ["vehicle", "accident"], "severity": "high", "tag": "Vehicle accident"},
        {"objects": ["graffiti"], "severity": "low", "tag": "Vandalism detected"},
        {"objects": ["crowd"], "severity": "medium", "tag": "Large crowd gathering"},
        {"objects": ["person"], "severity": "low", "tag": "Normal activity"},
    ]

    detection = random.choice(possible_detections)
    confidences = [round(random.uniform(0.75, 0.98), 2) for _ in detection["objects"]]

    return {
        "objectsDetected": detection["objects"],
        "confidence": confidences,
        "severity": detection["severity"],
        "aiTag": detection["tag"],
        "description": f"AI detected: {', '.join(detection['objects'])}",
    }


async def categorize_incident(title: str, description: str) -> dict:
    """
    Use AI to suggest the most appropriate category and severity for a text report.

    Currently: keyword-based stub.
    Later: replace with Gemini/OpenAI call.
    """
    text = (title + " " + description).lower()

    # Keyword rules — replace with LLM call
    if any(w in text for w in ["fire", "smoke", "burn", "flame"]):
        return {"category": "fire", "severity": "critical", "confidence": 0.91}
    if any(w in text for w in ["gun", "weapon", "shoot", "assault", "attack", "stab"]):
        return {"category": "assault", "severity": "critical", "confidence": 0.88}
    if any(w in text for w in ["accident", "crash", "collision", "car", "vehicle"]):
        return {"category": "traffic", "severity": "high", "confidence": 0.85}
    if any(w in text for w in ["steal", "theft", "rob", "pickpocket", "stolen"]):
        return {"category": "theft", "severity": "high", "confidence": 0.83}
    if any(w in text for w in ["graffiti", "vandal", "damage", "broken"]):
        return {"category": "vandalism", "severity": "low", "confidence": 0.80}
    if any(w in text for w in ["suspicious", "strange", "unusual", "watching"]):
        return {"category": "suspicious", "severity": "medium", "confidence": 0.78}
    if any(w in text for w in ["medical", "injury", "hurt", "faint", "unconscious"]):
        return {"category": "medical", "severity": "critical", "confidence": 0.89}

    return {"category": "other", "severity": "medium", "confidence": 0.60}


async def calculate_safety_score(
    total_incidents: int,
    critical_incidents: int,
    resolved_today: int,
    avg_response_time_minutes: float,
) -> float:
    """
    Calculate a 0–100 city safety score.

    Formula weights:
    - Resolution rate: 40%
    - Critical incident rate: 30%
    - Response time efficiency: 30%
    """
    if total_incidents == 0:
        return 95.0

    resolution_rate = min(resolved_today / max(total_incidents, 1), 1.0)
    critical_rate = critical_incidents / max(total_incidents, 1)
    response_efficiency = max(0, 1 - (avg_response_time_minutes / 30))  # 30min = 0%

    score = (
        resolution_rate * 40
        + (1 - critical_rate) * 30
        + response_efficiency * 30
    )
    return round(min(max(score, 0), 100), 1)
