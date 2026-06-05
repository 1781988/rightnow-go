from fastapi import APIRouter

from app.schemas.route_schema import (
    AddPoiRequest,
    RemovePoiRequest,
    ReorderRouteRequest,
    ReplacePoiRequest,
    RouteGenerateRequest,
    UpdateRouteConstraintsRequest,
)
from app.services.route_plan_service import add_poi, generate_route, get_route, remove_poi, reorder_route, replace_poi, update_constraints

router = APIRouter(prefix="/route", tags=["route"])


@router.post("/generate")
def generate(request: RouteGenerateRequest):
    return {"success": True, "data": generate_route(request.intent)}


@router.get("/{route_id}")
def detail(route_id: str):
    return {"success": True, "data": get_route(route_id)}


@router.post("/replace_poi")
def replace(request: ReplacePoiRequest):
    return {"success": True, "data": replace_poi(request.route_id, request.target_order)}


@router.post("/reorder")
def reorder(request: ReorderRouteRequest):
    return {"success": True, "data": reorder_route(request.route_id, request.ordered_poi_ids)}


@router.post("/add_poi")
def add(request: AddPoiRequest):
    return {"success": True, "data": add_poi(request.route_id, request.poi_id)}


@router.post("/remove_poi")
def remove(request: RemovePoiRequest):
    return {"success": True, "data": remove_poi(request.route_id, request.target_order)}


@router.post("/update_constraints")
def constraints(request: UpdateRouteConstraintsRequest):
    return {
        "success": True,
        "data": update_constraints(
            request.route_id,
            request.budget_per_person,
            request.pace,
            request.transport_preference,
        ),
    }
