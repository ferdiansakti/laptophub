from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Literal

class ProductSpec(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    brand: str = Field(min_length=1, max_length=80)
    model: str = Field(min_length=1, max_length=120)
    processor: str = Field(min_length=1, max_length=120)
    ram_gb: int = Field(ge=1, le=256)
    storage_gb: int = Field(ge=1, le=8192)
    storage_type: str = Field(min_length=1, max_length=20)
    gpu: str = Field(min_length=1, max_length=120)
    screen_inches: float = Field(gt=0, le=25)
    condition: Literal["Baru", "Bekas"]
    price: int = Field(ge=0, le=1_000_000_000)
    stock: int = Field(ge=0, le=100_000)

    @field_validator("brand", "model", "processor", "storage_type", "gpu")
    @classmethod
    def non_blank(cls, value):
        if not value.strip():
            raise ValueError("Field tidak boleh kosong.")
        return value

class GenerateDescriptionRequest(BaseModel):
    product: ProductSpec
    provider: Literal["openai", "gemini"] = "openai"
    language: Literal["id", "en"] = "id"
    tone: Literal["professional", "friendly", "concise"] = "professional"

class DescriptionResult(BaseModel):
    title: str
    description: str
    highlights: list[str]
    target_users: list[str]
    data_context: list[str]
    provider: str
    model: str
    warning: list[str] = []
