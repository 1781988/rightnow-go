from math import asin, cos, radians, sin, sqrt


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> int:
    radius = 6371000
    d_lat = radians(lat2 - lat1)
    d_lng = radians(lng2 - lng1)
    a = sin(d_lat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(d_lng / 2) ** 2
    return int(2 * radius * asin(sqrt(a)))


def estimate_travel(origin: dict, destination: dict, mode: str = "walking") -> dict:
    distance_m = haversine_m(origin["lat"], origin["lng"], destination["lat"], destination["lng"])
    speeds = {"walking": 75, "cycling": 200, "driving": 420}
    minutes = max(3, round(distance_m / speeds.get(mode, 75)))
    return {"mode": mode, "duration_minutes": minutes, "distance_m": distance_m}
