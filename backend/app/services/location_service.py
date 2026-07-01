"""
services/location_service.py — Location and geospatial utilities.
"""
import math
from typing import Optional


def haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """
    Calculate the distance in kilometers between two GPS coordinates.
    Uses the Haversine formula.
    """
    R = 6371  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlng / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def build_geo_query(lat: float, lng: float, radius_km: float) -> dict:
    """
    Build a MongoDB $geoWithin query for incidents within a radius.
    Note: requires 2dsphere index on {latitude, longitude} fields.
    This is a bounding-box approximation (simpler, no index required).
    """
    delta = radius_km / 111.0  # ~111 km per degree
    return {
        "latitude": {"$gte": lat - delta, "$lte": lat + delta},
        "longitude": {"$gte": lng - delta, "$lte": lng + delta},
    }


async def reverse_geocode(lat: float, lng: float) -> Optional[str]:
    """
    Reverse geocode coordinates to a human-readable address.

    Currently returns a placeholder.
    Later: integrate with Google Maps Geocoding API or Nominatim (free OSM).

    Example with Nominatim (no API key needed):
        import httpx
        async with httpx.AsyncClient() as client:
            r = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"lat": lat, "lon": lng, "format": "json"},
                headers={"User-Agent": "SafeCityAI/1.0"}
            )
            data = r.json()
            return data.get("display_name")
    """
    return f"Location at {lat:.4f}, {lng:.4f}"
