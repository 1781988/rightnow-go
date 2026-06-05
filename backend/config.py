import os

from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "即刻路书"
    api_prefix: str = "/api"
    default_city: str = "上海"
    default_anchor: str = "人民广场"
    llm_provider: str = ""
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-1.5-flash"
    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com/v1"
    deepseek_model: str = "deepseek-chat"
    tencent_map_key: str = ""


settings = Settings()

settings.llm_provider = os.getenv("LLM_PROVIDER", settings.llm_provider)
settings.openai_api_key = os.getenv("OPENAI_API_KEY", settings.openai_api_key)
settings.openai_base_url = os.getenv("OPENAI_BASE_URL", settings.openai_base_url)
settings.openai_model = os.getenv("OPENAI_MODEL", settings.openai_model)
settings.gemini_api_key = os.getenv("GEMINI_API_KEY", settings.gemini_api_key)
settings.gemini_model = os.getenv("GEMINI_MODEL", settings.gemini_model)
settings.deepseek_api_key = os.getenv("DEEPSEEK_API_KEY", settings.deepseek_api_key)
settings.deepseek_base_url = os.getenv("DEEPSEEK_BASE_URL", settings.deepseek_base_url)
settings.deepseek_model = os.getenv("DEEPSEEK_MODEL", settings.deepseek_model)
settings.tencent_map_key = os.getenv("TENCENT_MAP_KEY", settings.tencent_map_key)
