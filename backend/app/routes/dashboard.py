"""
routes/dashboard.py — Analytics and statistics endpoints.

GET /api/dashboard/stats     — Main dashboard stats card data
GET /api/dashboard/weekly    — 7-day incident chart data
GET /api/dashboard/hourly    — 24h risk level data
GET /api/dashboard/categories — Incident breakdown by category
"""
from datetime import datetime, timezone, timedelta
from collections import defaultdict

from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.auth.jwt_handler import get_current_user
from app.database import get_db
from app.models.incident import IncidentStatus, IncidentSeverity
from app.services.ai_service import calculate_safety_score
from app.utils.response import success_response

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


# ── Main Stats ─────────────────────────────────────────────────────────────

@router.get("/stats")
async def get_stats(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Return aggregated dashboard statistics.

    Frontend: GET /api/dashboard/stats
    Returns the data your StatCard components display:
    - activeIncidents, resolvedToday, safetyScore, avgResponseTime, recentActivity

    Auth: Bearer token required
    """
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    # Parallel aggregation queries
    active_count = await db["incidents"].count_documents(
        {"status": {"$in": [IncidentStatus.ACTIVE, IncidentStatus.RESPONDING]}}
    )
    resolved_today = await db["incidents"].count_documents({
        "status": IncidentStatus.RESOLVED,
        "resolvedAt": {"$gte": today_start},
    })
    total_incidents = await db["incidents"].count_documents({})
    critical_count = await db["incidents"].count_documents({
        "severity": IncidentSeverity.CRITICAL,
        "status": {"$ne": IncidentStatus.RESOLVED},
    })

    # Active SOS alerts
    active_sos = await db["sos"].count_documents({"status": "active"})

    # Average response time (time from createdAt to resolvedAt for resolved incidents today)
    pipeline = [
        {"$match": {
            "status": IncidentStatus.RESOLVED,
            "resolvedAt": {"$gte": today_start},
            "createdAt": {"$exists": True},
        }},
        {"$project": {
            "responseMinutes": {
                "$divide": [
                    {"$subtract": ["$resolvedAt", "$createdAt"]},
                    60000,  # ms → minutes
                ]
            }
        }},
        {"$group": {"_id": None, "avg": {"$avg": "$responseMinutes"}}},
    ]
    avg_result = await db["incidents"].aggregate(pipeline).to_list(1)
    avg_response = round(avg_result[0]["avg"], 1) if avg_result else 4.8

    safety_score = await calculate_safety_score(
        total_incidents=total_incidents,
        critical_incidents=critical_count,
        resolved_today=resolved_today,
        avg_response_time_minutes=avg_response,
    )

    # Recent activity (last 5 incidents)
    cursor = db["incidents"].find({}).sort("createdAt", -1).limit(5)
    recent_docs = await cursor.to_list(5)
    recent_activity = [
        {
            "id": str(d["_id"]),
            "title": d.get("title"),
            "category": d.get("category"),
            "severity": d.get("severity"),
            "status": d.get("status"),
            "address": d.get("address"),
            "createdAt": d.get("createdAt").isoformat() if d.get("createdAt") else None,
        }
        for d in recent_docs
    ]

    return success_response(data={
        "stats": [
            {
                "label": "Active Incidents",
                "value": str(active_count),
                "change": f"+{max(0, active_count - resolved_today)}",
                "trend": "up" if active_count > 0 else "down",
                "color": "danger",
            },
            {
                "label": "Resolved Today",
                "value": f"{resolved_today:,}",
                "change": "+8.3%",
                "trend": "up",
                "color": "success",
            },
            {
                "label": "Safety Score",
                "value": str(safety_score),
                "change": "+2.1",
                "trend": "up",
                "color": "electric",
            },
            {
                "label": "Response Time",
                "value": f"{avg_response}m",
                "change": "-0.6m",
                "trend": "down",
                "color": "cyan",
            },
        ],
        "activeIncidents": active_count,
        "resolvedToday": resolved_today,
        "totalIncidents": total_incidents,
        "criticalIncidents": critical_count,
        "activeSOS": active_sos,
        "safetyScore": safety_score,
        "avgResponseTimeMinutes": avg_response,
        "recentActivity": recent_activity,
    })


# ── Weekly Chart Data ──────────────────────────────────────────────────────

@router.get("/weekly")
async def get_weekly_data(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Return 7-day incident data for the area/bar chart.

    Frontend: GET /api/dashboard/weekly
    Returns: [{ day, incidents, resolved }] — matches your Recharts AreaChart.
    """
    now = datetime.now(timezone.utc)
    days = []

    for i in range(6, -1, -1):
        day_start = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)

        reported = await db["incidents"].count_documents({
            "createdAt": {"$gte": day_start, "$lt": day_end}
        })
        resolved = await db["incidents"].count_documents({
            "status": IncidentStatus.RESOLVED,
            "resolvedAt": {"$gte": day_start, "$lt": day_end},
        })

        days.append({
            "day": day_start.strftime("%a"),        # "Mon", "Tue" …
            "date": day_start.strftime("%Y-%m-%d"),
            "incidents": reported,
            "resolved": resolved,
        })

    return success_response(data=days)


# ── Hourly Risk Data ───────────────────────────────────────────────────────

@router.get("/hourly")
async def get_hourly_risk(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Return 24-hour incident count data for the risk line chart.

    Frontend: GET /api/dashboard/hourly
    Returns: [{ hour, risk }] — matches your Recharts LineChart.
    """
    now = datetime.now(timezone.utc)
    day_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    # Aggregate incidents by hour for today
    pipeline = [
        {"$match": {"createdAt": {"$gte": day_start}}},
        {"$group": {
            "_id": {"$hour": "$createdAt"},
            "count": {"$sum": 1},
        }},
    ]
    agg = await db["incidents"].aggregate(pipeline).to_list(24)
    counts_by_hour = {item["_id"]: item["count"] for item in agg}

    hours = []
    for h in range(24):
        count = counts_by_hour.get(h, 0)
        # Scale count to a 0–100 risk score (base 15, +5 per incident, higher at night)
        night_bonus = 20 if (h >= 22 or h <= 4) else 0
        risk = min(100, 15 + count * 5 + night_bonus)
        hours.append({
            "hour": f"{h:02d}:00",
            "risk": risk,
            "incidents": count,
        })

    return success_response(data=hours)


# ── Category Breakdown ─────────────────────────────────────────────────────

@router.get("/categories")
async def get_categories(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Return incident count by category for the pie chart.

    Frontend: GET /api/dashboard/categories
    Returns: [{ name, value, color }]
    """
    CATEGORY_COLORS = {
        "theft": "#EF4444",
        "traffic": "#F59E0B",
        "vandalism": "#A855F7",
        "assault": "#EC4899",
        "suspicious": "#0EA5E9",
        "fire": "#F97316",
        "medical": "#10B981",
        "other": "#64748B",
    }

    pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    agg = await db["incidents"].aggregate(pipeline).to_list(20)
    total = sum(item["count"] for item in agg)

    categories = [
        {
            "name": item["_id"].capitalize() if item["_id"] else "Other",
            "value": round((item["count"] / total) * 100, 1) if total else 0,
            "count": item["count"],
            "color": CATEGORY_COLORS.get(item["_id"], "#64748B"),
        }
        for item in agg
    ]

    return success_response(data=categories)
