import requests
from fastapi import APIRouter
from pydantic import BaseModel

from config import settings

router = APIRouter(prefix="/location", tags=["location"])


class ReverseLocationRequest(BaseModel):
    latitude: float
    longitude: float


def _coordinate_fallback(latitude: float, longitude: float) -> dict:
    if (30 < latitude < 32 and 120 < longitude < 122) or (22 < latitude < 24 and 112 < longitude < 114.5):
        return {
            "name": "人民广场附近",
            "city": "上海市",
            "district": "黄浦区",
            "landmark": "人民广场附近",
            "address": "上海市黄浦区附近",
            "latitude": latitude,
            "longitude": longitude,
            "source": "demo_shanghai_fallback",
        }
    return {
        "name": "人民广场附近",
        "city": "上海市",
        "district": "黄浦区",
        "landmark": "人民广场附近",
        "address": "上海市黄浦区人民广场附近",
        "latitude": 31.2317,
        "longitude": 121.4752,
        "source": "demo_shanghai_default",
    }


def _tencent_reverse(latitude: float, longitude: float) -> dict | None:
    if not settings.tencent_map_key:
        return None
    response = requests.get(
        "https://apis.map.qq.com/ws/geocoder/v1/",
        params={"location": f"{latitude},{longitude}", "key": settings.tencent_map_key, "get_poi": 1},
        timeout=8,
    )
    response.raise_for_status()
    payload = response.json()
    if payload.get("status") != 0:
        return None
    result = payload.get("result", {})
    ad_info = result.get("ad_info", {})
    address_component = result.get("address_component", {})
    pois = result.get("pois") or []
    landmark = pois[0].get("title") if pois else result.get("formatted_addresses", {}).get("recommend")
    city = ad_info.get("city") or address_component.get("city") or ""
    district = ad_info.get("district") or address_component.get("district") or ""
    return {
        "name": landmark or district,
        "city": city,
        "district": district,
        "landmark": landmark or district,
        "address": result.get("address") or f"{city}{district}",
        "latitude": latitude,
        "longitude": longitude,
        "source": "tencent_map",
    }


@router.post("/reverse")
def reverse_location(request: ReverseLocationRequest):
    try:
        location = _tencent_reverse(request.latitude, request.longitude)
    except Exception:
        location = None
    return {"success": True, "data": location or _coordinate_fallback(request.latitude, request.longitude)}
