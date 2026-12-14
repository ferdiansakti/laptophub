
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import description, health, assistant, prediction
from app.core.config import settings

app = FastAPI(
    title="LaptopHub GenAI Service",
    version="1.0.0",
    description="Layanan generasi deskripsi produk LaptopHub dengan konteks artefak Data Science."
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(health.router, prefix="/api/v1")
app.include_router(description.router, prefix="/api/v1")
app.include_router(assistant.router, prefix="/api/v1")
app.include_router(prediction.router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "service": "LaptopHub GenAI",
        "docs": "/docs",
        "health": "/api/v1/health"
    }