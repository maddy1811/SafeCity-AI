"""
routes/camera.py — Camera feed and AI image analysis endpoints.

POST /api/camera/upload  — Upload image/video, run AI analysis
GET  /api/camera/feeds   — List registered camera feeds (future)
"""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.auth.jwt_handler import get_current_user
from app.database import get_db
from app.services.ai_service import analyze_image
from app.utils.file_handler import save_upload, ALLOWED_ALL
from app.utils.response import success_response

router = APIRouter(prefix="/api/camera", tags=["Camera / AI Vision"])


@router.post("/upload")
async def upload_and_analyze(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Upload an image or video and receive AI analysis.

    Frontend: POST /api/camera/upload
    Body: FormData with field "file"
    Auth: Bearer token required

    Returns:
    {
        "objectsDetected": ["fire", "smoke"],
        "confidence": [0.92, 0.87],
        "severity": "critical",
        "aiTag": "Fire hazard detected",
        "description": "...",
        "filePath": "uploads/camera/abc123.jpg"
    }

    NOTE: Currently returns simulated AI results.
    Replace ai_service.analyze_image() internals with YOLO when ready.
    The API response shape will NOT change — frontend won't need updating.
    """
    # Save the file
    file_path = await save_upload(file, subfolder="camera", allowed_types=ALLOWED_ALL)

    # Run AI analysis (stub → YOLO later)
    analysis = await analyze_image(file_path)

    # Log to DB for audit trail
    await db["camera_logs"].insert_one({
        "uploadedBy": str(current_user["_id"]),
        "filePath": file_path,
        "analysis": analysis,
        "contentType": file.content_type,
    })

    return success_response(
        data={
            "filePath": file_path,
            "fileUrl": f"/{file_path}",            # served as static file
            **analysis,
        },
        message="Analysis complete.",
    )


@router.get("/feeds")
async def list_camera_feeds(current_user: dict = Depends(get_current_user)):
    """
    Placeholder for registered CCTV / smart camera feeds.
    Will return live RTSP stream URLs in a future release.
    """
    return success_response(
        data=[],
        message="Camera feeds endpoint ready. Integration coming in v2.",
    )
