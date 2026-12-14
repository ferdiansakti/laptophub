import json
import httpx
import ssl
try:
    import truststore
    SSL_CONTEXT = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
except ImportError:
    SSL_CONTEXT = True  # Default certificate verification remains enabled.

from app.core.config import settings
from app.preprocessing.normalizer import normalize_product
from app.services.prompt_service import build_prompt
from app.schemas.product import DescriptionResult



class GenerationService:

    async def generate(self, payload, context):
        product = normalize_product(payload.product.model_dump())

        system, user = build_prompt(
            product,
            context,
            payload.language,
            payload.tone
        )

        if payload.provider == "openai":
            content, model = await self._openai(system, user)
        else:
            content, model = await self._gemini(system, user)

        try:
            data = json.loads(content)

        except json.JSONDecodeError:
            # Do not silently fabricate structured fields
            # if provider returns invalid JSON.
            raise ValueError(
                "Model mengembalikan format yang tidak valid. "
                "Silakan coba kembali."
            )

        data["provider"] = payload.provider
        data["model"] = model

        data["data_context"] = [
            "Konteks Data Science digunakan sebagai referensi tambahan."
            if context.get("business_findings") or context.get("product_matches")
            else
            "Artefak Data Science belum tersedia; generasi hanya memakai spesifikasi input."
        ]

        data["warning"] = []

        if not context.get("product_matches"):
            data["warning"].append(
                "Tidak ditemukan kecocokan produk pada inventory_clean.csv; "
                "spesifikasi mengikuti input Admin."
            )

        if not context.get("business_findings"):
            data["warning"].append(
                "business_summary.csv belum tersedia; "
                "insight bisnis tidak disertakan."
            )

        return DescriptionResult(**data)


    async def _openai(self, system, user):

        if not settings.openai_api_key:
            raise ValueError(
                "OPENAI_API_KEY belum dikonfigurasi."
            )

        url = "https://api.openai.com/v1/chat/completions"

        body = {
            "model": settings.openai_model,
            "temperature": 0.3,
            "response_format": {
                "type": "json_object"
            },
            "messages": [
                {
                    "role": "system",
                    "content": system
                },
                {
                    "role": "user",
                    "content": user
                }
            ]
        }

        async with httpx.AsyncClient(
            timeout=settings.request_timeout,
            verify=SSL_CONTEXT
        ) as client:

            response = await client.post(
                url,
                headers={
                    "Authorization": f"Bearer {settings.openai_api_key}"
                },
                json=body
            )

            response.raise_for_status()

            data = response.json()

        return (
            data["choices"][0]["message"]["content"],
            settings.openai_model
        )


    async def _gemini(self, system, user):

        if not settings.gemini_api_key:
            raise ValueError(
                "GEMINI_API_KEY belum dikonfigurasi."
            )

        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.gemini_model}:generateContent"
        )

        body = {
            "systemInstruction": {
                "parts": [
                    {"text": system}
                ]
            },
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": user}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.3,
                "responseMimeType": "application/json"
            }
        }

        async with httpx.AsyncClient(
            timeout=settings.request_timeout,
            verify=SSL_CONTEXT
        ) as client:

            response = await client.post(
                url,
                params={
                    "key": settings.gemini_api_key
                },
                json=body
            )

            response.raise_for_status()

            data = response.json()

        return (
            data["candidates"][0]["content"]["parts"][0]["text"],
            settings.gemini_model
        )
