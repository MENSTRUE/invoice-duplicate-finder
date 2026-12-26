import type { BatchScanResponse, HealthResponse, InvoiceRecord, MetricsPayload, PairCheckResponse } from "../types/invoice";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  const res = await fetch(`${API_BASE}/api/v1/metrics`);
  if (!res.ok) throw new Error(`Metrics fetch failed (${res.status})`);
  return res.json();
}

export async function checkInvoicePair(
  invoiceA: InvoiceRecord,
  invoiceB: InvoiceRecord,
  riskThreshold: number
): Promise<PairCheckResponse> {
  const res = await fetch(`${API_BASE}/api/v1/check-pair`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ invoice_a: invoiceA, invoice_b: invoiceB, risk_threshold: riskThreshold }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Pair check failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function scanInvoicesCsv(file: File, riskThreshold: number): Promise<BatchScanResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("risk_threshold", String(riskThreshold));
  const res = await fetch(`${API_BASE}/api/v1/scan-csv`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "CSV scan failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
