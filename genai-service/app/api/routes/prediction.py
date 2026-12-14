from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel

from app.core.config import settings
from app.services.prediction_service import PricePredictionService


router = APIRouter(tags=["machine-learning"])


class PredictionRequest(BaseModel):
    # Atribut yang tidak disebutkan pengguna dapat bernilai null.
    # Pipeline ML menangani nilai kosong melalui preprocessing saat training.
    brand: str | None = None
    processor: str | None = None
    ram_gb: float | None = None
    storage_gb: float | None = None
    storage_type: str | None = None
    gpu: str | None = None
    screen_inches: float | None = None
    condition: str | None = None
    category: str | None = None
    target_usage: str | None = None
    year: int | None = None


@router.post("/predict-price")
async def predict_price(
    payload: PredictionRequest,
    x_genai_key: str | None = Header(default=None)
):

    if settings.service_api_key and x_genai_key != settings.service_api_key:
        raise HTTPException(
            status_code=401,
            detail="API key tidak valid."
        )

    try:
        service = PricePredictionService()

        result = service.predict(
            payload.model_dump()
        )

        return {
            "success": True,
            "data": result
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )