from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.adjust_api import router as adjust_router
from app.api.feedback_api import router as feedback_router
from app.api.intent_api import router as intent_router
from app.api.location_api import router as location_router
from app.api.poi_api import router as poi_router
from app.api.route_api import router as route_router
from config import settings

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(intent_router, prefix=settings.api_prefix)
app.include_router(location_router, prefix=settings.api_prefix)
app.include_router(poi_router, prefix=settings.api_prefix)
app.include_router(route_router, prefix=settings.api_prefix)
app.include_router(adjust_router, prefix=settings.api_prefix)
app.include_router(feedback_router, prefix=settings.api_prefix)


@app.get("/health")
def health():
    return {"success": True, "status": "ok"}
