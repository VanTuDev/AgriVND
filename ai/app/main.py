import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import debug, diagnose, filter, health, soil

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

app = FastAPI(
    title="AgriViet AI Service",
    description="Chẩn đoán bệnh cây trồng, phân tích đất, lọc ảnh crowdsource.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    # Cho phép truy cập từ điện thoại trong mạng LAN (http://192.168.x.x:3000)
    allow_origin_regex=r"^http://(192\.168(\.\d{1,3}){2}|10(\.\d{1,3}){3}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}):3000$",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(diagnose.router)
app.include_router(soil.router)
app.include_router(filter.router)
app.include_router(debug.router)
