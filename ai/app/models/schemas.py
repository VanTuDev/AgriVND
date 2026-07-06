from enum import Enum

from pydantic import BaseModel, Field


class CropType(str, Enum):
    DURIAN = "DURIAN"
    COFFEE = "COFFEE"
    RICE = "RICE"


class Severity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class RecommendedProduct(BaseModel):
    name: str
    dosage: str


class DiagnoseResponse(BaseModel):
    disease_name: str
    confidence: float = Field(ge=0, le=1)
    severity: Severity
    symptoms: str
    treatment: str
    recommended_products: list[RecommendedProduct] = []
    used_llm_fallback: bool = False


class SoilAnalyzeResponse(BaseModel):
    ph: float
    nitrogen: float
    phosphorus: float
    potassium: float
    recommendation: str


class SpamFilterResponse(BaseModel):
    is_valid: bool
    reason: str | None = None
    brightness: float
    sharpness: float


class HealthResponse(BaseModel):
    status: str
    version: str
    tflite_loaded: bool
    llm_fallback_enabled: bool
