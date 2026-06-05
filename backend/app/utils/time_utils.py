from datetime import datetime, timedelta


def parse_hhmm(value: str) -> datetime:
    return datetime.strptime(value, "%H:%M")


def fmt_hhmm(value: datetime) -> str:
    return value.strftime("%H:%M")


def add_minutes(hhmm: str, minutes: int) -> str:
    return fmt_hhmm(parse_hhmm(hhmm) + timedelta(minutes=minutes))


def is_open(opening_hours: str, hhmm: str) -> bool:
    current = parse_hhmm(hhmm).time()
    for part in opening_hours.split(","):
        start, end = [parse_hhmm(x.strip()).time() for x in part.split("-")]
        if start <= end and start <= current <= end:
            return True
        if start > end and (current >= start or current <= end):
            return True
    return False
