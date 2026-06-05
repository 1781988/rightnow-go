from uuid import uuid4

from app.data.mock_pois import ANCHORS
from app.schemas.intent_schema import Intent
from app.schemas.route_schema import RoutePlan, RouteSummary, TimelineItem
from app.services.poi_recall_service import all_pois, recall_for_stage
from app.services.recommendation_reason_service import build_reason
from app.utils.geo_utils import estimate_travel
from app.utils.time_utils import add_minutes, is_open

ROUTE_STORE: dict[str, RoutePlan] = {}


def split_intent_into_stages(intent: Intent) -> list[str]:
    stages = intent.required_categories or ["下午茶", "展览", "晚餐"]
    if intent.pace == "relaxed" and "休息点" not in stages and len(stages) >= 3:
        stages.insert(-1, "休息点")
    return stages[:6]


def _service_entries(poi) -> list[str]:
    entries = []
    if poi.coupon_available:
        entries.append("团购券")
    if poi.queue_available:
        entries.append("排队取号")
    if poi.booking_available:
        entries.append("预订")
    entries.append("打车/骑行")
    return entries


def _risk_notes(poi, start_time: str) -> list[str]:
    notes = []
    if poi.queue_minutes >= 25:
        notes.append("排队偏长")
    if not is_open(poi.opening_hours, start_time):
        notes.append("到达时可能未营业")
    if poi.realtime_status in ["busy", "full"]:
        notes.append("当前热度较高")
    return notes


def _profile_from_route(intent: Intent, pois: list) -> dict:
    categories = {}
    scene_tags = {}
    for poi in pois:
        categories[poi.category_level2] = categories.get(poi.category_level2, 0) + 1
        for tag in poi.scene_tags[:4]:
            scene_tags[tag] = scene_tags.get(tag, 0) + 1
    return {
        "preferred_categories": sorted(categories, key=categories.get, reverse=True)[:5],
        "preferred_scene_tags": sorted(scene_tags, key=scene_tags.get, reverse=True)[:6],
        "preferred_price_range": [0, intent.budget_per_person or 200],
        "disliked_tags": intent.disliked_features,
        "preferred_pace": intent.pace,
        "preferred_transport": intent.transport_preference,
        "confidence": min(98, 56 + len(pois) * 8),
    }

def _service_bundle_from_route(pois: list) -> dict:
    coupons = [poi for poi in pois if poi.coupon_available]
    queueable = [poi for poi in pois if poi.queue_available]
    bookable = [poi for poi in pois if poi.booking_available]
    return {
        "coupon_count": len(coupons),
        "coupon_saving_estimated": len(coupons) * 12,
        "queue_count": len(queueable),
        "booking_count": len(bookable),
        "ride_segments": max(0, len(pois) - 1),
        "bundle_title": "一键打包本路线服务",
        "entries": ["优惠券打包", "排队取号", "餐厅预订", "打车/骑行"]
    }


def _share_card_from_route(intent: Intent, summary: RouteSummary, pois: list) -> dict:
    names = [poi.name for poi in pois[:4]]
    return {
        "title": summary.title,
        "subtitle": f"{intent.location_anchor} · {len(pois)}站 · {summary.total_duration_minutes}分钟",
        "style": "小红书风格路线长图",
        "copy": f"今天的上海路线已生成：{' → '.join(names)}。少走回头路，保留拍照和吃饭的高光时刻。",
        "qr_hint": "好友扫码即可体验同款路线",
        "tags": ["上海", "AI路线", "即刻路书"] + intent.preferences[:3],
    }


def _build_route(intent: Intent, pois: list) -> RoutePlan:
    route_id = f"R{uuid4().hex[:10].upper()}"
    current_time = intent.start_time
    total_walk = 0
    timeline = []
    for index, poi in enumerate(pois, start=1):
        start = current_time
        end = add_minutes(start, poi.estimated_stay_minutes)
        next_travel = None
        if index < len(pois):
            next_poi = pois[index]
            mode = "walking" if intent.transport_preference == "walking_first" else "driving"
            next_travel = estimate_travel(
                {"lat": poi.latitude, "lng": poi.longitude},
                {"lat": next_poi.latitude, "lng": next_poi.longitude},
                mode,
            )
            if mode == "walking":
                total_walk += next_travel["distance_m"]
            current_time = add_minutes(end, next_travel["duration_minutes"])
        else:
            current_time = end
        timeline.append(
            TimelineItem(
                order=index,
                start_time=start,
                end_time=end,
                poi=poi,
                category=poi.category_level2,
                reason=build_reason(poi, intent),
                travel_to_next=next_travel,
                service_entries=_service_entries(poi),
                risk_notes=_risk_notes(poi, start),
            )
        )

    total_cost = sum(poi.avg_price for poi in pois)
    total_duration = max(0, int((int(current_time[:2]) * 60 + int(current_time[3:])) - (int(intent.start_time[:2]) * 60 + int(intent.start_time[3:]))))
    alerts = []
    if current_time > intent.end_time:
        alerts.append(f"当前排程预计 {current_time} 结束，可能超过目标结束时间 {intent.end_time}。")
    if any(poi.queue_minutes >= 30 for poi in pois):
        alerts.append("检测到部分站点排队较久，可使用动态调整自动替换或重排。")

    title = f"{intent.location_anchor}{'轻松约会' if intent.scenario == 'date' else '亲子' if intent.scenario == 'family' else '本地探索'}路线"
    service_count = sum(len(_service_entries(poi)) for poi in pois)
    summary = RouteSummary(
        title=title,
        total_duration_minutes=total_duration,
        total_cost_estimated=total_cost,
        total_walk_distance_m=total_walk,
        theme="少决策、少绕路、可消费闭环",
        alerts=alerts,
        service_count=service_count,
        coupon_saving_estimated=sum(12 for poi in pois if poi.coupon_available),
    )
    route = RoutePlan(
        route_id=route_id,
        intent=intent,
        summary=summary,
        timeline=timeline,
        dynamic_status={
            "current_location": intent.location_anchor,
            "next_stop": timeline[0].poi.name if timeline else None,
            "weather": "多云",
            "queue_warning_count": sum(1 for poi in pois if poi.queue_minutes >= 25),
            "traffic_status": "步行友好",
            "last_adjustment": "暂无",
        },
        preference_profile=_profile_from_route(intent, pois),
        service_bundle=_service_bundle_from_route(pois),
        share_card=_share_card_from_route(intent, summary, pois),
    )
    ROUTE_STORE[route_id] = route
    return route


def generate_route(intent: Intent) -> RoutePlan:
    start_location = getattr(intent, "start_location", None) or {}
    current_location = (
        {"lat": start_location.get("latitude"), "lng": start_location.get("longitude")}
        if start_location.get("latitude") and start_location.get("longitude")
        else ANCHORS.get(intent.location_anchor, ANCHORS["人民广场"])
    )
    current_time = intent.start_time
    selected = []
    selected_ids = set()
    for stage in split_intent_into_stages(intent):
        candidates = recall_for_stage(intent, stage, current_location, current_time, selected_ids)
        if not candidates:
            continue
        best = candidates[0]
        selected.append(best)
        selected_ids.add(best.poi_id)
        travel = estimate_travel(current_location, {"lat": best.latitude, "lng": best.longitude})
        current_time = add_minutes(add_minutes(current_time, travel["duration_minutes"]), best.estimated_stay_minutes)
        current_location = {"lat": best.latitude, "lng": best.longitude}
    if len(selected) < 4:
        for poi in all_pois():
            if poi.poi_id in selected_ids:
                continue
            selected.append(poi)
            selected_ids.add(poi.poi_id)
            if len(selected) >= 4:
                break
    return _build_route(intent, selected)


def get_route(route_id: str) -> RoutePlan:
    return ROUTE_STORE[route_id]


def replace_poi(route_id: str, target_order: int) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    target = route.timeline[target_order - 1].poi
    current_location = ANCHORS.get(route.intent.location_anchor, ANCHORS["人民广场"]) if target_order == 1 else {
        "lat": route.timeline[target_order - 2].poi.latitude,
        "lng": route.timeline[target_order - 2].poi.longitude,
    }
    exclude = {item.poi.poi_id for item in route.timeline}
    alternatives = recall_for_stage(route.intent, target.category_level2, current_location, route.timeline[target_order - 1].start_time, exclude)
    if alternatives:
        pois = [item.poi for item in route.timeline]
        pois[target_order - 1] = alternatives[0]
        new_route = _build_route(route.intent, pois)
        new_route.dynamic_status["last_adjustment"] = f"已替换第 {target_order} 站"
        return new_route
    route.summary.alerts.append("暂未找到合适的同类替代地点。")
    return route


def reorder_route(route_id: str, ordered_poi_ids: list[int]) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    by_id = {item.poi.poi_id: item.poi for item in route.timeline}
    pois = [by_id[poi_id] for poi_id in ordered_poi_ids if poi_id in by_id]
    new_route = _build_route(route.intent, pois)
    new_route.dynamic_status["last_adjustment"] = "已按新的站点顺序重新计算时间线"
    return new_route


def add_poi(route_id: str, poi_id: int) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    poi = next(item for item in all_pois() if item.poi_id == poi_id)
    pois = [item.poi for item in route.timeline]
    if poi.poi_id not in {item.poi_id for item in pois}:
        pois.append(poi)
    new_route = _build_route(route.intent, pois)
    new_route.dynamic_status["last_adjustment"] = f"已新增 {poi.name}"
    return new_route


def remove_poi(route_id: str, target_order: int) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    pois = [item.poi for item in route.timeline]
    if 1 <= target_order <= len(pois):
        removed = pois.pop(target_order - 1)
        new_route = _build_route(route.intent, pois)
        new_route.dynamic_status["last_adjustment"] = f"已删除 {removed.name}"
        return new_route
    return route


def update_constraints(route_id: str, budget_per_person: int | None, pace: str | None, transport_preference: str | None) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    intent = route.intent.model_copy(deep=True)
    if budget_per_person is not None:
        intent.budget_per_person = budget_per_person
    if pace is not None:
        intent.pace = pace
    if transport_preference is not None:
        intent.transport_preference = transport_preference
    new_route = generate_route(intent)
    new_route.dynamic_status["last_adjustment"] = "已按新的预算/节奏/交通方式重新规划"
    return new_route
