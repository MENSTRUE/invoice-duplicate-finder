from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


class InvoiceRecord(BaseModel):
    invoice_no: str = Field(..., min_length=2, max_length=100)
    entity_id: str = Field(..., min_length=1, max_length=100)
    invoice_date: str = Field(..., description="ISO date YYYY-MM-DD")
    amount: float = Field(..., gt=0)
    n_items: int = Field(default=1, ge=1)
    country: str = Field(default="United Kingdom", min_length=2, max_length=80)

    @field_validator("invoice_no", "entity_id", "country")
    @classmethod
    def strip_text(cls, v: str) -> str:
        s = v.strip()
        if not s:
            raise ValueError("Field cannot be empty.")
        return s


class PairCheckRequest(BaseModel):
    invoice_a: InvoiceRecord
    invoice_b: InvoiceRecord
    risk_threshold: Optional[float] = Field(default=None, ge=0.10, le=0.99)


class FeatureBreakdownItem(BaseModel):
    name: str
    value: float


class PairCheckResponse(BaseModel):
    duplicate_probability: float
    decision: Literal["duplicate_risk", "non_duplicate"]
    risk_band: Literal["HIGH", "MEDIUM", "LOW"]
    threshold: float
    rule_risk_score: float
    feature_breakdown: list[FeatureBreakdownItem]
    latency_ms: float


class FlaggedPairItem(BaseModel):
    pair_id: int
    inv_a: str
    inv_b: str
    entity_a: str
    entity_b: str
    amount_a: float
    amount_b: float
    days_diff: int
    inv_no_sim: float
    rule_risk_score: float
    duplicate_probability: float
    risk_band: Literal["HIGH", "MEDIUM", "LOW"]
    decision: Literal["duplicate_risk", "non_duplicate"]


class BatchScanResponse(BaseModel):
    total_invoices: int
    candidate_pairs_checked: int
    flagged_duplicates: int
    threshold: float
    results: list[FlaggedPairItem]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_features: int
    feature_names: list[str]
    default_threshold: float
