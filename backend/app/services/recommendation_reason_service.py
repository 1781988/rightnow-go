from app.schemas.intent_schema import Intent
from app.schemas.poi_schema import Poi


def build_reason(poi: Poi, intent: Intent) -> str:
    wanted = set(intent.preferences + intent.companions + intent.required_categories)
    tags = poi.ai_tags + poi.scene_tags
    matched = [tag for tag in tags if tag in wanted]
    if not matched:
        matched = tags[:2]

    price_text = "在预算内" if intent.budget_per_person is None or poi.avg_price <= intent.budget_per_person else "略高于预算"
    queue_text = "当前排队较短" if poi.queue_minutes <= 15 else f"当前约需等 {poi.queue_minutes} 分钟"
    service = []
    if poi.coupon_available:
        service.append("有团购券")
    if poi.booking_available:
        service.append("可预订")
    if poi.queue_available:
        service.append("可取号")
    service_text = f"，{'、'.join(service)}" if service else ""
    return f"{poi.name}符合{', '.join(matched[:3])}偏好，人均{poi.avg_price}元{price_text}，评分{poi.score}，{queue_text}{service_text}。"
