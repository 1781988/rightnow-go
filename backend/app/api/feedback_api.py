from fastapi import APIRouter

from app.services.feedback_service import add_favorite, build_profile, save_feedback

router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.post("/submit")
def submit(payload: dict):
    return save_feedback(payload)


@router.post("/favorite")
def favorite(payload: dict):
    return add_favorite(payload)


@router.get("/profile")
def profile():
    return {"success": True, "data": build_profile()}
