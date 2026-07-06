from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import diagnose, filter, health, soil

app = FastAPI(
    title="AgriViet AI Service",
    description="Chẩn đoán bệnh cây trồng, phân tích đất, lọc ảnh crowdsource.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(diagnose.router)
app.include_router(soil.router)
app.include_router(filter.router)
