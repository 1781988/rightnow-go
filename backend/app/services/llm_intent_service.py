import json
import re

import requests

from app.schemas.intent_schema import Intent, IntentParseRequest
from config import settings


def _provider() -> str:
    provider = settings.llm_provider.lower().strip()
    if provider:
        return provider
    if settings.deepseek_api_key:
        return "deepseek"
    if settings.openai_api_key:
        return "openai"
    if settings.gemini_api_key:
        return "gemini"
    return ""


def _prompt(request: IntentParseRequest) -> str:
    location = request.location or {}
    return f"""
你是“即刻路书”的本地路线规划意图解析器。请把用户的自然语言出行需求解析成严格 JSON，不要输出 Markdown。

城市：{request.city or "上海"}
当前位置/选择位置：{location.get("name") or ""} {location.get("address") or ""}
首页快捷场景：{request.selected_scene or ""}
控件开始时间：{request.start_time or ""}
控件结束时间：{request.end_time or ""}
控件预算：{request.budget_per_person or ""}
控件同行：{request.companion or ""}
是否以控件覆盖冲突：{request.use_control_overrides}
用户输入：{request.user_input}

输出字段：
date, start_time, end_time, location_anchor, companions, preferences,
disliked_features, required_categories, budget_total, budget_per_person,
pace, transport_preference, must_visit, avoid, scenario

要求：
1. location_anchor 必须优先识别上海区域，例如人民广场、南京东路、外滩、陆家嘴、静安寺、张园、新天地、思南公馆、武康路、安福路、徐家汇、豫园、前滩、虹口。
2. 如果文字和控件冲突，use_control_overrides 为 true 时使用控件，否则以用户文字为准。
3. required_categories 使用下午茶、咖啡、展览、街区、公园、晚餐、小酒馆、夜景、早餐、小吃、伴手礼、亲子、书店、休息点等短词。
4. scenario 使用 date、family、citywalk、rainy、food、intensive 之一。
5. pace 使用 relaxed 或 intensive。
6. transport_preference 使用 walking_first 或 taxi_first。
"""


def _extract_json(text: str) -> dict:
    match = re.search(r"\{.*\}", text, re.S)
    if not match:
        raise ValueError("LLM response does not contain JSON")
    return json.loads(match.group(0))


def _chat_completions(base_url: str, api_key: str, model: str, prompt: str) -> dict:
    response = requests.post(
        f"{base_url.rstrip('/')}/chat/completions",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        json={
            "model": model,
            "messages": [
                {"role": "system", "content": "You return strict JSON only."},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.2,
        },
        timeout=18,
    )
    response.raise_for_status()
    content = response.json()["choices"][0]["message"]["content"]
    return _extract_json(content)


def _gemini(api_key: str, model: str, prompt: str) -> dict:
    response = requests.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        params={"key": api_key},
        json={"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.2}},
        timeout=18,
    )
    response.raise_for_status()
    content = response.json()["candidates"][0]["content"]["parts"][0]["text"]
    return _extract_json(content)


def parse_intent_with_llm(request: IntentParseRequest) -> Intent | None:
    provider = _provider()
    if not provider:
        return None
    prompt = _prompt(request)
    try:
        if provider == "openai" and settings.openai_api_key:
            data = _chat_completions(settings.openai_base_url, settings.openai_api_key, settings.openai_model, prompt)
        elif provider == "deepseek" and settings.deepseek_api_key:
            data = _chat_completions(settings.deepseek_base_url, settings.deepseek_api_key, settings.deepseek_model, prompt)
        elif provider == "gemini" and settings.gemini_api_key:
            data = _gemini(settings.gemini_api_key, settings.gemini_model, prompt)
        else:
            return None
        return Intent(**data)
    except Exception:
        return None
