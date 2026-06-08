import os
import uuid
from datetime import datetime

from fastapi import APIRouter, File, HTTPException, Query, UploadFile
from bson import ObjectId

from ..database import get_db
from ..services.gpx_parser import parse_gpx
from ..services.analytics import compute_analytics, compute_gradient_segments
from ..models.ride import (
    RideListItem,
    RideDetail,
    RideListResponse,
    RideAnalyticsOut,
)

router = APIRouter()


def _serialize_ride(doc: dict) -> dict:
    doc["_id"] = str(doc["_id"])
    if isinstance(doc.get("uploaded_at"), datetime):
        doc["uploaded_at"] = doc["uploaded_at"].isoformat()
    if doc.get("summary"):
        if isinstance(doc["summary"].get("start_time"), datetime):
            doc["summary"]["start_time"] = doc["summary"]["start_time"].isoformat()
        if isinstance(doc["summary"].get("end_time"), datetime):
            doc["summary"]["end_time"] = doc["summary"]["end_time"].isoformat()
    return doc


MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
MAX_TRACK_POINTS = 50000


@router.post("/upload", response_model=RideListItem, status_code=201)
async def upload_gpx(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".gpx"):
        raise HTTPException(status_code=422, detail="Only .gpx files are accepted")

    upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    os.makedirs(upload_dir, exist_ok=True)
    temp_path = os.path.join(upload_dir, f"{uuid.uuid4().hex}.gpx")

    try:
        content = await file.read()

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail=f"File too large (max {MAX_FILE_SIZE // 1024 // 1024}MB)",
            )

        with open(temp_path, "wb") as f:
            f.write(content)

        raw_points = parse_gpx(temp_path)
        if not raw_points:
            raise HTTPException(status_code=422, detail="No track points found in GPX file")

        if len(raw_points) > MAX_TRACK_POINTS:
            raise HTTPException(
                status_code=422,
                detail=f"Too many track points ({len(raw_points)}), max is {MAX_TRACK_POINTS}",
            )

        enriched_points, summary = compute_analytics(raw_points)

        has_elevation = any(p.get("ele", 0) > 0 for p in enriched_points)
        has_timestamps = any(p.get("time") is not None for p in enriched_points)
        elevation_count = sum(1 for p in enriched_points if p.get("ele", 0) > 0)
        diagnostics = {
            "has_elevation": has_elevation,
            "has_timestamps": has_timestamps,
            "point_count": len(enriched_points),
            "elevation_values": elevation_count,
        }

        ride_name = os.path.splitext(file.filename)[0] if file.filename else "未命名骑行"
        gradient_segments = compute_gradient_segments(enriched_points)
        elevation_profile = [{"dist": p["dist"], "ele": p["ele"]} for p in enriched_points]
        speed_profile = [{"dist": p["dist"], "speed": p["speed"]} for p in enriched_points if p.get("speed", 0) > 0]

        doc = {
            "name": ride_name,
            "filename": file.filename,
            "uploaded_at": datetime.utcnow(),
            "summary": summary,
            "diagnostics": diagnostics,
            "track_points": enriched_points,
            "analytics": {
                "gradient_segments": gradient_segments,
                "elevation_profile": elevation_profile,
                "speed_profile": speed_profile,
            },
        }

        db = await get_db()
        result = await db.rides.insert_one(doc)
        doc["_id"] = str(result.inserted_id)

        return _serialize_ride(doc)

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


@router.get("", response_model=RideListResponse)
async def list_rides(page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100)):
    db = await get_db()
    skip = (page - 1) * page_size
    total = await db.rides.count_documents({})
    cursor = db.rides.find({}, {"track_points": 0}).sort("uploaded_at", -1).skip(skip).limit(page_size)
    items = [_serialize_ride(doc) async for doc in cursor]
    return RideListResponse(items=items, total=total)


@router.get("/{ride_id}", response_model=RideDetail)
async def get_ride(ride_id: str):
    db = await get_db()
    if not ObjectId.is_valid(ride_id):
        raise HTTPException(status_code=404, detail="Ride not found")
    doc = await db.rides.find_one({"_id": ObjectId(ride_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Ride not found")
    return _serialize_ride(doc)


@router.delete("/{ride_id}", status_code=204)
async def delete_ride(ride_id: str):
    db = await get_db()
    if not ObjectId.is_valid(ride_id):
        raise HTTPException(status_code=404, detail="Ride not found")
    result = await db.rides.delete_one({"_id": ObjectId(ride_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ride not found")
    return None


@router.get("/{ride_id}/analytics", response_model=RideAnalyticsOut)
async def get_analytics(ride_id: str):
    db = await get_db()
    if not ObjectId.is_valid(ride_id):
        raise HTTPException(status_code=404, detail="Ride not found")
    doc = await db.rides.find_one(
        {"_id": ObjectId(ride_id)},
        {"analytics": 1, "track_points": 1, "summary.point_count": 1},
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Ride not found")

    # Use pre-computed analytics if available (new uploads)
    if doc.get("analytics"):
        return RideAnalyticsOut(
            gradient_segments=doc["analytics"].get("gradient_segments", []),
            elevation_profile=doc["analytics"].get("elevation_profile", []),
            speed_profile=doc["analytics"].get("speed_profile", []),
        )

    # Fallback for legacy records (before analytics were stored in doc)
    points = doc.get("track_points", [])
    gradient_segments = compute_gradient_segments(points)
    elevation_profile = [{"dist": p["dist"], "ele": p["ele"]} for p in points]
    speed_profile = [{"dist": p["dist"], "speed": p["speed"]} for p in points if p.get("speed", 0) > 0]

    return RideAnalyticsOut(
        gradient_segments=gradient_segments,
        elevation_profile=elevation_profile,
        speed_profile=speed_profile,
    )
