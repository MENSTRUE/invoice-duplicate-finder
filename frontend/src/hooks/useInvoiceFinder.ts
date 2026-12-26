import { useEffect, useState } from "react";
import { checkInvoicePair, fetchHealth, fetchMetrics, scanInvoicesCsv } from "../services/api";
import type { BatchScanResponse, HealthResponse, InvoiceRecord, MetricsPayload, PairCheckResponse } from "../types/invoice";

export function useInvoiceFinder() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [pairResult, setPairResult] = useState<PairCheckResponse | null>(null);
  const [batchResult, setBatchResult] = useState<BatchScanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
      })
      .catch(() => setHealth(null));
  }, []);

  async function runPairCheck(a: InvoiceRecord, b: InvoiceRecord, threshold: number) {
    setLoading(true);
    setError(null);
    try {
      const data = await checkInvoicePair(a, b, threshold);
      setPairResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to evaluate invoice pair");
    } finally {
      setLoading(false);
    }
  }

  async function runBatchScan(file: File, threshold: number) {
    setLoading(true);
    setError(null);
    try {
      const data = await scanInvoicesCsv(file, threshold);
      setBatchResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to scan CSV");
    } finally {
      setLoading(false);
    }
  }

  return { health, metrics, pairResult, batchResult, loading, error, runPairCheck, runBatchScan };
}
