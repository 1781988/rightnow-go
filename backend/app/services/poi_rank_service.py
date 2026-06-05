from app.schemas.intent_schema import Intent
from app.schemas.poi_schema import Poi
from app.utils.time_utils import is_open


def rank_poi(poi: Poi, intent: Intent, start_time: str) -> float:
    wanted_tags = set(intent.preferences + intent.companions + [intent.scenario])
    if "雨天友好" in wanted_tags:
        wanted_tags.add("室内")
    if intent.pace == "relaxed":
        wanted_tags.add("轻松")

    poi_tags = set(poi.ai_tags + poi.scene_tags)
    category_score = 26 if poi.category_level2 in intent.required_categories or poi.category_level1 in intent.required_categories else 0
    tag_score = min(100, len(wanted_tags & poi_tags) * 24 + category_score)
    distance_score = max(0, 100 - poi.distance_m / 70)

    if intent.budget_per_person:
        price_score = 100 if poi.avg_price <= intent.budget_per_person else max(0, 100 - (poi.avg_price - intent.budget_per_person) * 0.8)
    else:
        price_score = 80

    rating_score = poi.score / 5 * 100
    time_score = 100 if is_open(poi.opening_hours, start_time) else 25
    queue_score = max(0, 100 - poi.queue_minutes * 2)
    service_score = (8 if poi.coupon_available else 0) + (8 if poi.booking_available else 0) + (6 if poi.queue_available else 0)
    negative_penalty = 20 * len(set(intent.disliked_features + intent.avoid) & set(poi.negative_tags))
    if "排队久" in poi.negative_tags and "不想排队" in intent.disliked_features:
        negative_penalty += 18

    score = (
        0.22 * tag_score
        + 0.18 * distance_score
        + 0.14 * price_score
        + 0.14 * rating_score
        + 0.12 * time_score
        + 0.10 * queue_score
        + 0.10 * min(100, service_score * 5)
        - negative_penalty
    )
    return round(max(score, 0), 2)
