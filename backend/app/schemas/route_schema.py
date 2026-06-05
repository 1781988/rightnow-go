from pydantic import BaseModel, Field

from app.schemas.intent_schema import Intent
from app.schemas.poi_schema import Poi


class RouteGenerateRequest(BaseModel):
    intent: Intent


class TimelineItem(BaseModel):
    order: int
    start_time: str
    end_time: str
    poi: Poi
    category: str
    reason: str
    travel_to_next: dict | None = None
    service_entries: list[str] = Field(default_factory=list)
    risk_notes: list[str] = Field(default_factory=list)


class RouteSummary(BaseModel):
    title: str
    total_duration_minutes: int
    total_cost_estimated: int
    total_walk_distance_m: int
    theme: str
    alerts: list[str] = Field(default_factory=list)
    service_count: int = 0
    coupon_saving_estimated: int = 0


class RoutePlan(BaseModel):
    route_id: str
    intent: Intent
    summary: RouteSummary
    timeline: list[TimelineItem]
    dynamic_status: dict = Field(default_factory=dict)
    preference_profile: dict = Field(default_factory=dict)
    service_bundle: dict = Field(default_factory=dict)
    share_card: dict = Field(default_factory=dict)


class ReplacePoiRequest(BaseModel):
    route_id: str
    target_order: int
    reason: str | None = None
    keep_constraints: dict = Field(default_factory=dict)


class ReorderRouteRequest(BaseModel):
    route_id: str
    ordered_poi_ids: list[int]


class AddPoiRequest(BaseModel):
    route_id: str
    poi_id: int


class RemovePoiRequest(BaseModel):
    route_id: str
    target_order: int


class UpdateRouteConstraintsRequest(BaseModel):
    route_id: str
    budget_per_person: int | None = None
    pace: str | None = None
    transport_preference: str | None = None


class DynamicAdjustRequest(BaseModel):
    route_id: str
    trigger: str
    current_time: str | None = None
