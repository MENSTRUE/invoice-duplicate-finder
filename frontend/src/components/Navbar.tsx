import { AlertCircle, CheckCircle2, Cpu, FileSearch } from "lucide-react";
import type { HealthResponse } from "../types/invoice";

interface Props {
  health: HealthResponse | null;
}

export function Navbar({ health }: Props) {
  const ready = Boolean(health?.onnx_ready);
  return (
    <header className="border-b border-slate-800/80 bg-[#080f20]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
            <FileSearch className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-white">InvoiceDuplicate Finder Studio</h1>
            <p className="text-xs text-slate-400">Day 72/100 · Duplicate Invoice Risk &amp; Pairwise Similarity Engine (ONNX CPU)</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {ready ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300 ring-1 ring-emerald-500/30">
              <CheckCircle2 className="h-3.5 w-3.5" />
              ONNX Ready · {health?.champion_model}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 font-medium text-rose-300 ring-1 ring-rose-500/30">
              <AlertCircle className="h-3.5 w-3.5" />
              API Offline
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/80 px-3 py-1 font-medium text-slate-300 ring-1 ring-slate-700">
            <Cpu className="h-3.5 w-3.5 text-sky-400" />
            CPU Runtime
          </span>
        </div>
      </div>
    </header>
  );
}
