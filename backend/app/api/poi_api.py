from fastapi import APIRouter

from app.schemas.poi_schema import PoiSearchRequest
from app.services.poi_recall_service import all_pois, search_pois

router = APIRouter(prefix="/poi", tags=["poi"])


@router.get("/list")
def list_pois():
    return {"success": True, "data": all_pois()}


@router.post("/search")
def search(request: PoiSearchRequest):
    return {"success": True, "data": search_pois(request)}
