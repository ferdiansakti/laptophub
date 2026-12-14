
import os
from pathlib import Path
from dataclasses import dataclass
from dotenv import load_dotenv

# Lokasi .env selalu mengacu pada folder genai-service
BASE_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BASE_DIR / ".env"

# Muat konfigurasi secara eksplisit dan prioritaskan isi file .env
load_dotenv(dotenv_path=ENV_FILE, override=True)


def _csv_list(value: str):
    return [x.strip() for x in value.split(",") if x.strip()]


@dataclass
class Settings:
    service_api_key: str = os.getenv("GENAI_SERVICE_API_KEY", "").strip()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    data_dir: str = str(BASE_DIR / os.getenv("DATA_DIR", "data"))
    cors_origins: list = None
    request_timeout: float = float(os.getenv("AI_TIMEOUT_SECONDS", "35"))

    def __post_init__(self):
        self.cors_origins = _csv_list(
            os.getenv("CORS_ORIGINS", "http://localhost:4000")
        )


settings = Settings()