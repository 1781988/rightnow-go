from fastapi import APIRouter

from app.schemas.route_schema import DynamicAdjustRequest
from app.services.dynamic_adjust_service import dynamic_adjust

router = APIRouter(prefix="/route", tags=["adjust"])


@router.post("/dynamic_adjust")
def adjust(request: DynamicAdjustRequest):
    return {"success": True, "data": dynamic_adjust(request.route_id, request.trigger)}
