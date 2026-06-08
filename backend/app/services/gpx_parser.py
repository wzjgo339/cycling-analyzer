import re

import gpxpy

from .coord_convert import wgs84_to_gcj02


def _sanitize_xml(file_path: str) -> str:
    """Strip DOCTYPE declarations to prevent XXE attacks before passing to XML parser."""
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()
    # Remove DOCTYPE declarations (e.g. <!DOCTYPE ... >) to prevent XXE
    content = re.sub(r"<!DOCTYPE\s+[^>]*>", "", content, flags=re.IGNORECASE | re.DOTALL)
    return content


def parse_gpx(file_path: str) -> list[dict]:
    """Parse a GPX file and return track points in GCJ-02 coordinates."""
    safe_xml = _sanitize_xml(file_path)
    gpx = gpxpy.parse(safe_xml)

    points: list[dict] = []
    for track in gpx.tracks:
        for segment in track.segments:
            for pt in segment.points:
                lon, lat = wgs84_to_gcj02(pt.longitude, pt.latitude)
                ele = pt.elevation if pt.elevation is not None else 0.0
                points.append({
                    "lon": round(lon, 6),
                    "lat": round(lat, 6),
                    "ele": round(ele, 1),
                    "time": pt.time.isoformat() if pt.time else None,
                })

    return points
