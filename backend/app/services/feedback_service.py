FEEDBACK_STORE: list[dict] = []
FAVORITE_STORE: list[dict] = []

DEFAULT_PROFILE = {
    "user_id": 1,
    "preferred_categories": ["下午茶", "展览", "小酒馆"],
    "preferred_scene_tags": ["拍照好看", "轻松", "情侣", "室内"],
    "preferred_price_range": [80, 220],
    "disliked_tags": ["排队久", "长距离步行"],
    "preferred_pace": "relaxed",
    "preferred_transport": "walking_first",
    "confidence": 72,
    "recent_actions": [],
}


def save_feedback(payload: dict) -> dict:
    FEEDBACK_STORE.append(payload)
    return {"success": True, "count": len(FEEDBACK_STORE), "profile": build_profile()}


def add_favorite(payload: dict) -> dict:
    FAVORITE_STORE.append(payload)
    return {"success": True, "count": len(FAVORITE_STORE), "profile": build_profile()}


def build_profile() -> dict:
    profile = DEFAULT_PROFILE.copy()
    recent = FEEDBACK_STORE[-6:] + FAVORITE_STORE[-6:]
    preferred_categories = list(profile["preferred_categories"])
    scene_tags = list(profile["preferred_scene_tags"])
    disliked = list(profile["disliked_tags"])
    for item in recent:
        if item.get("category") and item["category"] not in preferred_categories:
            preferred_categories.insert(0, item["category"])
        for tag in item.get("tags", []):
            if tag not in scene_tags:
                scene_tags.insert(0, tag)
        if item.get("reason") and item["reason"] not in disliked and item.get("type") == "replace":
            disliked.insert(0, item["reason"])
    profile["preferred_categories"] = preferred_categories[:6]
    profile["preferred_scene_tags"] = scene_tags[:8]
    profile["disliked_tags"] = disliked[:6]
    profile["confidence"] = min(96, DEFAULT_PROFILE["confidence"] + len(recent) * 3)
    profile["recent_actions"] = recent[-8:]
    profile["favorite_count"] = len(FAVORITE_STORE)
    profile["feedback_count"] = len(FEEDBACK_STORE)
    return profile
