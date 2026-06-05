import re

from app.schemas.intent_schema import Intent


def _unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))


def parse_intent(user_input: str) -> Intent:
    text = user_input.strip()
    budget_match = re.search(r"人均\s*(\d+)|(\d+)\s*左右|预算\s*(\d+)|(\d+)\s*元", text)
    budget = next((int(x) for x in budget_match.groups() if x), 200) if budget_match else 200

    time_match = re.search(r"(\d{1,2})\s*[点:：](\d{1,2})?", text)
    start_hour = int(time_match.group(1)) if time_match else (14 if "下午" in text else 10)
    if "下午" in text and start_hour < 12:
        start_hour += 12
    start_minute = int(time_match.group(2) or 0) if time_match else 0
    start_time = f"{start_hour:02d}:{start_minute:02d}"

    preferences = []
    for keyword, tag in [
        ("拍", "拍照好看"),
        ("出片", "拍照好看"),
        ("浪漫", "浪漫"),
        ("安静", "安静"),
        ("室内", "室内"),
        ("下雨", "雨天友好"),
        ("雨", "雨天友好"),
        ("不累", "轻松"),
        ("不想太累", "轻松"),
        ("轻松", "轻松"),
        ("本地", "本地人路线"),
        ("小众", "小众"),
        ("亲子", "亲子"),
        ("宠物", "宠物"),
        ("海派", "海派风情"),
        ("梧桐", "梧桐街区"),
        ("本帮", "上海经典"),
        ("小笼", "上海经典"),
    ]:
        if keyword in text:
            preferences.append(tag)

    companions = []
    if any(x in text for x in ["女朋友", "男朋友", "情侣", "约会", "纪念日"]):
        companions.append("情侣")
    if any(x in text for x in ["孩子", "小朋友", "娃", "亲子"]):
        companions.append("亲子")
    if any(x in text for x in ["朋友", "同事"]):
        companions.append("朋友")

    required_categories = []
    for keyword, category in [
        ("下午茶", "下午茶"),
        ("咖啡", "咖啡"),
        ("展", "展览"),
        ("书店", "书店"),
        ("逛", "街区"),
        ("citywalk", "街区"),
        ("公园", "公园"),
        ("晚餐", "晚餐"),
        ("吃饭", "晚餐"),
        ("小酒馆", "小酒馆"),
        ("喝酒", "小酒馆"),
        ("夜景", "夜景"),
        ("夜宵", "夜宵"),
        ("早餐", "早餐"),
        ("早市", "早餐"),
        ("小吃", "小吃"),
        ("伴手礼", "伴手礼"),
    ]:
        if keyword in text and category not in required_categories:
            required_categories.append(category)

    if not required_categories:
        required_categories = ["下午茶", "展览", "晚餐"]

    disliked = []
    if any(x in text for x in ["不想太累", "不累", "不想走"]):
        disliked.append("长距离步行")
    if "不想排队" in text:
        disliked.append("排队久")
    if "太吵" in text or "安静" in text:
        disliked.append("略吵")

    pace = "intensive" if any(x in text for x in ["特种兵", "多打卡", "紧凑"]) else "relaxed"
    if pace == "intensive" and "街区" not in required_categories:
        required_categories.append("街区")
    if pace == "relaxed" and "休息点" not in required_categories and len(required_categories) >= 3:
        required_categories.insert(-1, "休息点")

    scenario = "date" if "情侣" in companions else "family" if "亲子" in companions else "citywalk"
    location = "人民广场"
    for anchor in ["人民广场", "南京东路", "外滩", "陆家嘴", "静安寺", "张园", "新天地", "思南公馆", "武康路", "安福路", "徐家汇", "豫园", "前滩", "虹口", "上海"]:
        if anchor in text:
            location = anchor
            break

    return Intent(
        start_time=start_time,
        end_time="21:00",
        location_anchor=location,
        companions=_unique(companions),
        preferences=_unique(preferences),
        disliked_features=_unique(disliked),
        required_categories=_unique(required_categories),
        budget_per_person=budget,
        pace=pace,
        transport_preference="walking_first",
        scenario=scenario,
    )
