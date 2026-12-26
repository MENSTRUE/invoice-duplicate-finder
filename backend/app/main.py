from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, invoices
from app.core.config import settings
from app.inference.engine import InvoiceDuplicateEngine
from app.services.invoice_service import InvoiceService


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = InvoiceDuplicateEngine(
        models_dir=settings.models_path,
        default_threshold=settings.risk_threshold,
    )
    engine.load()
    app.state.service = InvoiceService(engine=engine, reports_dir=settings.reports_path)
    yield


app = FastAPI(
    title="InvoiceDuplicate Finder API",
    description="Day 72/100 — Duplicate Invoice Risk & Pairwise Similarity Engine (ONNX CPU)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(invoices.router)
