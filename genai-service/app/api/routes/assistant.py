from typing import Literal
import json
import httpx
import ssl
try:
    import truststore
    SSL_CONTEXT = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
except ImportError:
    SSL_CONTEXT = True  # Default certificate verification remains enabled.
from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field
from app.core.config import settings

router = APIRouter(tags=["assistant"])

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1500)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    products: list[dict] = Field(default_factory=list, max_length=30)
    conversation: list[ChatMessage] = Field(default_factory=list, max_length=8)
    analytics_context: dict = Field(default_factory=dict)

@router.post("/assistant/chat")
async def assistant_chat(payload: ChatRequest, x_genai_key: str | None = Header(default=None)):
    if settings.service_api_key and x_genai_key != settings.service_api_key:
        raise HTTPException(status_code=401, detail="Kunci akses layanan GenAI tidak valid.")
    if not settings.openai_api_key:
        raise HTTPException(status_code=503, detail="OPENAI_API_KEY belum dikonfigurasi pada GenAI Service.")

    system = """Anda adalah LaptopHub Smart Assistant untuk platform Smart Laptop Inventory and Business.
Jawab dalam Bahasa Indonesia yang profesional, natural, dan langsung pada inti.
Scope: inventaris laptop, harga, stok, spesifikasi, rekomendasi pembelian, programming, desain, produktivitas, dan analisis bisnis laptop.
Gunakan data produk aktual yang diberikan. Jangan mengarang harga, stok, spesifikasi, fitur, benchmark, atau transaksi.
Bedakan fakta database dengan analisis/rekomendasi. Jika spesifikasi tidak tersedia, nyatakan keterbatasannya.
Untuk programming pertimbangkan processor, RAM, storage, GPU. Untuk desain pertimbangkan GPU dan layar, tetapi jangan mengklaim akurasi warna/resolusi jika tidak tersedia.
Untuk perbandingan, susun tabel ringkas dan simpulkan kelebihan/kekurangan masing-masing.
Jika kebutuhan atau anggaran belum jelas, berikan rekomendasi awal dari data yang ada dan ajukan satu pertanyaan klarifikasi relevan.
Jika pertanyaan di luar scope LaptopHub, tolak dengan sopan."""
    context = {
        "live_products_from_mariadb": payload.products,
        "data_science_context": payload.analytics_context,
        "latest_question": payload.message,
        "instruction": "Produk dan stok dari MariaDB adalah sumber kebenaran utama. CSV hanya konteks analitik tambahan, bukan pengganti stok terkini."
    }
    messages = [{"role": "system", "content": system}]
    messages.extend([m.model_dump() for m in payload.conversation[-8:]])
    messages.append({"role": "user", "content": json.dumps(context, ensure_ascii=False)})
    body = {"model": settings.openai_model, "temperature": 0.25, "messages": messages}
    try:
        async with httpx.AsyncClient(timeout=settings.request_timeout, verify=SSL_CONTEXT) as client:
            response = await client.post("https://api.openai.com/v1/chat/completions", headers={"Authorization": f"Bearer {settings.openai_api_key}"}, json=body)
            response.raise_for_status()
            data = response.json()
        answer = data["choices"][0]["message"]["content"].strip()
        return {"success": True, "data": {"answer": answer, "model": data.get("model", settings.openai_model), "source": "openai+live-mariadb"}}
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="OpenAI terlalu lama merespons. Silakan coba kembali.") from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=502, detail="OpenAI menolak permintaan. Periksa kuota, billing, dan konfigurasi API key.") from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="GenAI Service gagal memproses pertanyaan.") from exc
