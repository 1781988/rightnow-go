from pydantic import BaseModel, Field


class PoiSearchRequest(BaseModel):
    location_anchor: str = "人民广场"
    category: str | None = None
    budget_per_person: int | None = None
    scene_tags: list[str] = Field(default_factory=list)
    avoid_tags: list[str] = Field(default_factory=list)
    radius_km: float = 8
    start_time: str = "15:00"


class Poi(BaseModel):
    poi_id: int
    name: str
    address: str
    city: str
    district: str
    longitude: float
    latitude: float
    category_level1: str
    category_level2: str
    avg_price: int
    score: float
    opening_hours: str
    estimated_stay_minutes: int
    queue_minutes: int
    booking_available: bool
    realtime_status: str
    ai_tags: list[str]
    scene_tags: list[str]
    negative_tags: list[str]
    coupon_available: bool = False
    queue_available: bool = False
    transport_modes: list[str] = Field(default_factory=list)
    ugc_highlight: str | None = None
    recommendation_score: float = 0
    distance_m: int = 0
