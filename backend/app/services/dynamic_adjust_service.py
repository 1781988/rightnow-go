from app.schemas.route_schema import RoutePlan
from app.services.poi_recall_service import recall_for_stage
from app.services.route_plan_service import ROUTE_STORE, _build_route


def _replace_busy_pois(route: RoutePlan, pois: list) -> list:
    used = {poi.poi_id for poi in pois}
    updated = []
    for poi in pois:
        if poi.queue_minutes >= 25 or poi.realtime_status in ["busy", "full"]:
            alternatives = recall_for_stage(route.intent, poi.category_level2, {"lat": poi.latitude, "lng": poi.longitude}, route.intent.start_time, used)
            updated.append(alternatives[0] if alternatives else poi)
        else:
            updated.append(poi)
    return updated


def dynamic_adjust(route_id: str, trigger: str) -> RoutePlan:
    route = ROUTE_STORE[route_id]
    intent = route.intent.model_copy(deep=True)
    pois = [item.poi for item in route.timeline]
    note = f"已根据「{trigger}」更新路线"

    if trigger in ["我累了", "不想走了", "少走路"]:
        intent.pace = "relaxed"
        intent.transport_preference = "taxi_first"
        pois = sorted(pois, key=lambda poi: (poi.distance_m, poi.estimated_stay_minutes))[: max(2, len(pois) - 1)]
        note = "已减少后续站点并优先打车/短距离移动"

    elif trigger in ["下雨了", "雨天", "暴晒"]:
        intent.preferences = list(set(intent.preferences + ["室内", "雨天友好"]))
        outdoor_bad = {"雨天体验下降", "雨天不适合露台", "暴晒"}
        kept = [poi for poi in pois if not (set(poi.negative_tags) & outdoor_bad)]
        if len(kept) < len(pois):
            pois = kept
        stages = [item.category for item in route.timeline if item.poi.poi_id not in {poi.poi_id for poi in pois}]
        used = {poi.poi_id for poi in pois}
        for stage in stages:
            alternatives = recall_for_stage(intent, "室内", {"lat": pois[-1].latitude, "lng": pois[-1].longitude} if pois else {"lat": 45.7719, "lng": 126.6175}, intent.start_time, used)
            if alternatives:
                pois.append(alternatives[0])
                used.add(alternatives[0].poi_id)
        note = "已过滤户外暴露点并补入室内地点"

    elif trigger in ["排队太久", "排队预警"]:
        pois = _replace_busy_pois(route, pois)
        note = "已替换或后移排队较久的站点"

    elif trigger in ["想省钱", "预算降低"]:
        intent.budget_per_person = max(80, int((intent.budget_per_person or 200) * 0.75))
        pois = [poi for poi in pois if poi.avg_price <= intent.budget_per_person or poi.avg_price == 0]
        if len(pois) < 3:
            pois = [item.poi for item in route.timeline]
        note = f"已将人均预算调整到 {intent.budget_per_person} 元附近"

    elif trigger in ["想换安静的", "安静一点"]:
        intent.preferences = list(set(intent.preferences + ["安静"]))
        pois = [poi for poi in pois if "略吵" not in poi.negative_tags and "高峰略吵" not in poi.negative_tags]
        note = "已优先保留安静、适合聊天的地点"

    elif trigger in ["提前吃饭", "想提前吃饭"]:
        dinner = [poi for poi in pois if poi.category_level2 in ["晚餐", "小酒馆", "夜宵"]]
        others = [poi for poi in pois if poi not in dinner]
        pois = dinner + others
        note = "已将餐饮站点前置并重新计算时间线"

    adjusted = _build_route(intent, pois)
    adjusted.summary.alerts.append(note)
    adjusted.dynamic_status["last_adjustment"] = note
    adjusted.dynamic_status["weather"] = "小雨" if "雨" in trigger else adjusted.dynamic_status.get("weather", "多云")
    return adjusted
