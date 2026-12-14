from fastapi import APIRouter
from app.services.context_service import DataContextService
from app.core.config import settings

router = APIRouter(tags=["health"])

@router.get("/health")
def health():
    context = DataContextService(settings.data_dir)
    return {
        "status": "ok",
        "service": "laptophub-genai",
        "data_context": "loaded" if context.has_data else "not_loaded",
        "providers_configured": {
            "openai": bool(settings.openai_api_key),
            "gemini": bool(settings.gemini_api_key)
        }
    }
