
import logging

from fastapi import APIRouter, HTTPException, Header

from app.core.config import settings
from app.schemas.product import GenerateDescriptionRequest
from app.services.context_service import DataContextService
from app.services.generation_service import GenerationService


logger = logging.getLogger(__name__)

router = APIRouter(tags=["product-generation"])


@router.post("/generate-description")
async def generate_description(
    payload: GenerateDescriptionRequest,
    x_genai_key: str | None = Header(default=None)
):
    if settings.service_api_key and x_genai_key != settings.service_api_key:
        raise HTTPException(
            status_code=401,
            detail="Kunci akses layanan GenAI tidak valid."
        )

    context_service = DataContextService(settings.data_dir)
    context = context_service.build_context(
        payload.product.model_dump()
    )

    service = GenerationService()

    try:
        result = await service.generate(payload, context)

        return {
            "success": True,
            "data": result.model_dump()
        }

    except ValueError as exc:
        logger.exception("GENAI VALIDATION ERROR")

        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )

    except TimeoutError:
        logger.exception("GENAI TIMEOUT ERROR")

        raise HTTPException(
            status_code=504,
            detail="Layanan AI terlalu lama merespons. Silakan coba kembali."
        )

    except Exception:
        logger.exception("GENAI GENERATION ERROR")

        raise HTTPException(
            status_code=502,
            detail="Generasi AI gagal. Periksa traceback pada terminal FastAPI."
        )
