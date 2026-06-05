from pydantic import BaseModel, Field


class IntentParseRequest(BaseModel):
    user_input: str
    city: str = "上海"
    location: dict | None = None
    selected_scene: str | None = None
    start_time: str | None = None
    end_time: str | None = None
    budget_per_person: int | None = None
    companion: str | None = None
    use_control_overrides: bool = False


class Intent(BaseModel):
    date: str = "today"
    start_time: str = "15:00"
    end_time: str = "21:00"
    location_anchor: str = "人民广场"
    companions: list[str] = Field(default_factory=list)
    preferences: list[str] = Field(default_factory=list)
    disliked_features: list[str] = Field(default_factory=list)
    required_categories: list[str] = Field(default_factory=list)
    budget_total: int | None = None
    budget_per_person: int | None = 200
    pace: str = "relaxed"
    transport_preference: str = "walking_first"
    must_visit: list[str] = Field(default_factory=list)
    avoid: list[str] = Field(default_factory=list)
    scenario: str = "citywalk"
    start_location: dict | None = None
