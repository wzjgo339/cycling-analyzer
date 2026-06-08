import math
from datetime import datetime, timezone


def _parse_time(ts: str | None) -> datetime | None:
    """Parse ISO timestamp with optional Z suffix."""
    if not ts:
        return None
    ts = ts.strip()
    if ts.endswith("Z"):
        ts = ts[:-1] + "+00:00"
    try:
        return datetime.fromisoformat(ts)
    except (ValueError, TypeError):
        return None


def haversine(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    """Distance in meters between two coordinates."""
    R = 6371000
    dlon = math.radians(lon2 - lon1)
    dlat = math.radians(lat2 - lat1)
    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    )
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def compute_analytics(raw_points: list[dict]) -> tuple[list[dict], dict]:
    """Compute distance, gradient, speed for each point and summary stats."""
    if len(raw_points) < 2:
        return [], {}

    enriched: list[dict] = []
    total_distance = 0.0
    elevation_gain = 0.0
    elevation_loss = 0.0
    max_speed = 0.0
    total_speed = 0.0
    speed_count = 0
    moving_time = 0.0

    prev_pt = raw_points[0]
    first_ele = prev_pt.get("ele", 0) or 0
    max_elevation = first_ele
    min_elevation = first_ele

    enriched.append({
        **prev_pt,
        "dist": 0.0,
        "gradient": 0.0,
        "speed": 0.0,
    })

    ele = prev_pt.get("ele", 0) or 0
    max_elevation = max(max_elevation, ele)
    min_elevation = min(min_elevation, ele)

    for i in range(1, len(raw_points)):
        curr = raw_points[i]
        d = haversine(prev_pt["lon"], prev_pt["lat"], curr["lon"], curr["lat"])
        total_distance += d

        ele_curr = curr.get("ele", 0) or 0
        ele_prev = prev_pt.get("ele", 0) or 0
        ele_diff = ele_curr - ele_prev

        if ele_diff > 0:
            elevation_gain += ele_diff
        else:
            elevation_loss += abs(ele_diff)

        max_elevation = max(max_elevation, ele_curr)
        min_elevation = min(min_elevation, ele_curr)

        gradient = (ele_diff / d * 100) if d > 0 else 0.0

        speed = 0.0
        dt = 0.0
        t1 = _parse_time(prev_pt.get("time"))
        t2 = _parse_time(curr.get("time"))
        if t1 is not None and t2 is not None:
            dt = (t2 - t1).total_seconds()
            if dt > 0:
                speed = (d / dt) * 3.6
                if speed > 1.0:
                    moving_time += dt
                total_speed += speed
                speed_count += 1

        if speed > max_speed:
            max_speed = speed

        enriched.append({
            **curr,
            "dist": round(total_distance, 1),
            "gradient": round(gradient, 2),
            "speed": round(speed, 1),
        })

        prev_pt = curr

    first_time = raw_points[0].get("time")
    last_time = raw_points[-1].get("time")
    total_time = 0
    t_start = _parse_time(first_time)
    t_end = _parse_time(last_time)
    if t_start is not None and t_end is not None:
        total_time = (t_end - t_start).total_seconds()

    avg_speed = round(total_speed / speed_count, 1) if speed_count > 0 else 0.0

    summary = {
        "total_distance": round(total_distance, 1),
        "total_elevation_gain": round(elevation_gain, 1),
        "total_elevation_loss": round(elevation_loss, 1),
        "max_elevation": round(max_elevation, 1),
        "min_elevation": round(min_elevation, 1),
        "avg_speed": avg_speed,
        "max_speed": round(max_speed, 1),
        "moving_time": round(moving_time, 0),
        "total_time": round(total_time, 0),
        "start_time": first_time,
        "end_time": last_time,
        "point_count": len(enriched),
    }

    return enriched, summary


def compute_gradient_segments(points: list[dict]) -> list[dict]:
    """Group track points into segments by gradient category for colorized rendering."""
    if not points:
        return []

    def gradient_color(g: float) -> str:
        ag = abs(g)
        if g < -10:
            return "#1d4ed8"
        if g < -5:
            return "#3b82f6"
        if g < -2:
            return "#60a5fa"
        if ag < 2:
            return "#22c55e"
        if ag < 5:
            return "#eab308"
        if ag < 8:
            return "#f97316"
        if ag < 10:
            return "#ef4444"
        return "#b91c1c"

    segments: list[dict] = []
    start_idx = 0
    current_color = gradient_color(points[0].get("gradient", 0))

    for i in range(1, len(points)):
        color = gradient_color(points[i].get("gradient", 0))
        if color != current_color:
            segments.append({
                "start_dist": points[start_idx].get("dist", 0),
                "end_dist": points[i - 1].get("dist", 0),
                "avg_gradient": round(
                    sum(p.get("gradient", 0) for p in points[start_idx:i]) / (i - start_idx), 2
                ),
                "color": current_color,
                "start_idx": start_idx,
                "end_idx": i - 1,
            })
            start_idx = i
            current_color = color

    # last segment
    segments.append({
        "start_dist": points[start_idx].get("dist", 0),
        "end_dist": points[-1].get("dist", 0),
        "avg_gradient": round(
            sum(p.get("gradient", 0) for p in points[start_idx:]) / (len(points) - start_idx), 2
        ),
        "color": current_color,
        "start_idx": start_idx,
        "end_idx": len(points) - 1,
    })

    return segments
