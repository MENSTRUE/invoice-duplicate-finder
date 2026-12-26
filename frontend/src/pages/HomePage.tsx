import { AlertTriangle } from "lucide-react";
import { InvoiceStudio } from "../components/InvoiceStudio";
import { MetricsBar } from "../components/MetricsBar";
import { Navbar } from "../components/Navbar";
import { useInvoiceFinder } from "../hooks/useInvoiceFinder";

export function HomePage() {
  const { health, metrics, pairResult, batchResult, loading, error, runPairCheck, runBatchScan } = useInvoiceFinder();

  return (
    <div className="min-h-screen bg-[#060b18] text-slate-100">
      <Navbar health={health} />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <MetricsBar metrics={metrics} />
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}
        <InvoiceStudio
          pairResult={pairResult}
          batchResult={batchResult}
          loading={loading}
          onRunPair={runPairCheck}
          onRunBatch={runBatchScan}
        />
      </main>
    </div>
  );
}
