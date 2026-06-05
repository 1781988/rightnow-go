from fastapi import APIRouter

from app.schemas.intent_schema import IntentParseRequest
from app.services.intent_service import parse_intent
from app.services.llm_intent_service import parse_intent_with_llm

router = APIRouter(prefix="/intent", tags=["intent"])


def _location_anchor(location: dict | None) -> str | None:
    if not location:
        return None
    text = f"{location.get('name') or ''}{location.get('address') or ''}"
    for anchor in ["人民广场", "南京东路", "外滩", "陆家嘴", "静安寺", "张园", "新天地", "思南公馆", "武康路", "安福路", "徐家汇", "豫园", "前滩", "虹口"]:
        if anchor in text:
            return anchor
    for key in ["landmark", "district", "city", "name"]:
        value = location.get(key)
        if value:
            return value
    return None


@router.post("/parse")
def parse(request: IntentParseRequest):
    intent = parse_intent_with_llm(request) or parse_intent(request.user_input)
    if request.start_time:
        intent.start_time = request.start_time
    if request.end_time:
        intent.end_time = request.end_time
    if request.use_control_overrides:
        if request.budget_per_person:
            intent.budget_per_person = request.budget_per_person
        if request.companion:
            intent.companions = [request.companion]
        if request.selected_scene:
            intent.scenario = request.selected_scene
    elif not intent.companions and request.companion:
        intent.companions = [request.companion]
    anchor = _location_anchor(request.location)
    if anchor:
        intent.location_anchor = anchor
    if request.location:
        intent.start_location = request.location
    return {"success": True, "data": intent}
