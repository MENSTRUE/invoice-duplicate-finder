from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from app.schemas.invoice import BatchScanResponse, PairCheckRequest, PairCheckResponse

router = APIRouter(prefix="/api/v1", tags=["invoices"])


@router.post("/check-pair", response_model=PairCheckResponse)
def check_invoice_pair(payload: PairCheckRequest, request: Request):
    try:
        return request.app.state.service.check_pair(
            inv_a=payload.invoice_a.model_dump(),
            inv_b=payload.invoice_b.model_dump(),
            threshold=payload.risk_threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/scan-csv", response_model=BatchScanResponse)
async def scan_invoices_csv(
    request: Request,
    file: UploadFile = File(...),
    risk_threshold: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV file exceeds 5 MB limit.")
    try:
        return request.app.state.service.scan_csv(raw, threshold=risk_threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
