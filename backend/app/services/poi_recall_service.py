from app.data.mock_pois import ANCHORS, MOCK_POIS
from app.schemas.intent_schema import Intent
from app.schemas.poi_schema import Poi, PoiSearchRequest
from app.services.poi_rank_service import rank_poi
from app.utils.geo_utils import haversine_m


def _anchor(location_anchor: str) -> dict:
    return ANCHORS.get(location_anchor, ANCHORS["人民广场"])


def all_pois() -> list[Poi]:
    return [Poi(**raw) for raw in MOCK_POIS]


def search_pois(request: PoiSearchRequest) -> list[Poi]:
    anchor = _anchor(request.location_anchor)
    intent = Intent(
        location_anchor=request.location_anchor,
        preferences=request.scene_tags,
        disliked_features=request.avoid_tags,
        required_categories=[request.category] if request.category else [],
        budget_per_person=request.budget_per_person,
    )
    results = []
    for poi in all_pois():
        poi.distance_m = haversine_m(anchor["lat"], anchor["lng"], poi.latitude, poi.longitude)
        if poi.distance_m > request.radius_km * 1000:
            continue
        if request.category and request.category not in [poi.category_level1, poi.category_level2, *poi.scene_tags]:
            continue
        if request.budget_per_person and poi.avg_price and poi.avg_price > request.budget_per_person * 1.55:
            continue
        if set(request.avoid_tags) & set(poi.negative_tags):
            continue
        poi.recommendation_score = rank_poi(poi, intent, request.start_time)
        results.append(poi)
    return sorted(results, key=lambda item: item.recommendation_score, reverse=True)


def recall_for_stage(intent: Intent, category: str, current_location: dict, current_time: str, exclude_ids: set[int] | None = None) -> list[Poi]:
    exclude_ids = exclude_ids or set()
    candidates = []
    for poi in all_pois():
        if poi.poi_id in exclude_ids:
            continue
        category_match = category in [poi.category_level1, poi.category_level2] or category in poi.scene_tags or category in poi.ai_tags
        if not category_match:
            continue
        poi.distance_m = haversine_m(current_location["lat"], current_location["lng"], poi.latitude, poi.longitude)
        poi.recommendation_score = rank_poi(poi, intent, current_time)
        candidates.append(poi)
    return sorted(candidates, key=lambda item: item.recommendation_score, reverse=True)


def nearby_alternatives(poi: Poi, intent: Intent, exclude_ids: set[int], limit: int = 6) -> list[Poi]:
    current_location = {"lat": poi.latitude, "lng": poi.longitude}
    candidates = recall_for_stage(intent, poi.category_level2, current_location, intent.start_time, exclude_ids)
    return candidates[:limit]
