import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  GitCompare,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import type { BatchScanResponse, InvoiceRecord, PairCheckResponse } from "../types/invoice";

interface Props {
  pairResult: PairCheckResponse | null;
  batchResult: BatchScanResponse | null;
  loading: boolean;
  onRunPair: (a: InvoiceRecord, b: InvoiceRecord, threshold: number) => void;
  onRunBatch: (file: File, threshold: number) => void;
}

const PRESETS: { label: string; a: InvoiceRecord; b: InvoiceRecord }[] = [
  {
    label: "Exact Duplicate",
    a: { invoice_no: "536365", entity_id: "17850", invoice_date: "2026-11-10", amount: 139.12, n_items: 7, country: "United Kingdom" },
    b: { invoice_no: "536365", entity_id: "17850", invoice_date: "2026-11-11", amount: 139.12, n_items: 7, country: "United Kingdom" },
  },
  {
    label: "Suffix / Typo Duplicate",
    a: { invoice_no: "536365", entity_id: "17850", invoice_date: "2026-11-10", amount: 139.12, n_items: 7, country: "United Kingdom" },
    b: { invoice_no: "536365-A", entity_id: "17850", invoice_date: "2026-11-12", amount: 139.12, n_items: 7, country: "United Kingdom" },
  },
  {
    label: "Slight Amount Drift",
    a: { invoice_no: "540112", entity_id: "15311", invoice_date: "2026-11-14", amount: 640.00, n_items: 11, country: "United Kingdom" },
    b: { invoice_no: "INV-540112", entity_id: "15311", invoice_date: "2026-11-16", amount: 645.20, n_items: 11, country: "United Kingdom" },
  },
  {
    label: "Legit Distinct Invoice",
    a: { invoice_no: "536365", entity_id: "17850", invoice_date: "2026-11-10", amount: 139.12, n_items: 7, country: "United Kingdom" },
    b: { invoice_no: "892104", entity_id: "13047", invoice_date: "2026-12-01", amount: 985.50, n_items: 22, country: "France" },
  },
];

const SAMPLE_CSV = `invoice_no,entity_id,invoice_date,amount,n_items,country
536365,17850,2026-11-10,139.12,7,United Kingdom
536365-A,17850,2026-11-12,139.12,7,United Kingdom
540112,15311,2026-11-14,640.00,11,United Kingdom
INV-540112,15311,2026-11-15,644.50,11,United Kingdom
541220,14911,2026-11-18,312.40,5,EIRE
541990,14911,2026-12-02,1280.00,19,EIRE
542010,13047,2026-11-20,985.50,22,France
542010,13047,2026-11-21,985.50,22,France`;

export function InvoiceStudio({ pairResult, batchResult, loading, onRunPair, onRunBatch }: Props) {
  const [tab, setTab] = useState<"pair" | "batch">("pair");
  const [invA, setInvA] = useState<InvoiceRecord>(PRESETS[1].a);
  const [invB, setInvB] = useState<InvoiceRecord>(PRESETS[1].b);
  const [threshold, setThreshold] = useState(0.5);

  function exportJson() {
    if (!pairResult) return;
    const blob = new Blob([JSON.stringify({ invoice_a: invA, invoice_b: invB, result: pairResult }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `duplicate_check_${invA.invoice_no}_${invB.invoice_no}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportBatchCsv() {
    if (!batchResult) return;
    const header = "pair_id,inv_a,inv_b,entity_a,entity_b,amount_a,amount_b,days_diff,inv_no_sim,rule_risk_score,duplicate_probability,risk_band,decision";
    const rows = batchResult.results.map(
      (r) =>
        `${r.pair_id},"${r.inv_a}","${r.inv_b}","${r.entity_a}","${r.entity_b}",${r.amount_a},${r.amount_b},${r.days_diff},${r.inv_no_sim},${r.rule_risk_score},${r.duplicate_probability},${r.risk_band},${r.decision}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flagged_duplicate_invoices_day72.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function loadSampleCsv() {
    const file = new File([SAMPLE_CSV], "sample_ap_invoices.csv", { type: "text/csv" });
    onRunBatch(file, threshold);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-800 bg-[#0b1326] p-1">
          <button
            type="button"
            onClick={() => setTab("pair")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              tab === "pair" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            Pairwise Invoice Check
          </button>
          <button
            type="button"
            onClick={() => setTab("batch")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition ${
              tab === "batch" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Batch CSV Duplicate Scanner
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0b1326] px-3.5 py-2 text-xs">
          <span className="text-slate-400">Risk Threshold:</span>
          <input
            type="range"
            min={0.3}
            max={0.95}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-28 accent-amber-400"
          />
          <span className="w-9 font-semibold text-amber-400">{Math.round(threshold * 100)}%</span>
        </div>
      </div>

      {tab === "pair" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1326] p-5 lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setInvA(p.a);
                    setInvB(p.b);
                    onRunPair(p.a, p.b, threshold);
                  }}
                  className="rounded-lg border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300 transition hover:border-amber-500/60 hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { title: "Invoice A (Existing)", state: invA, setter: setInvA },
                { title: "Invoice B (Incoming)", state: invB, setter: setInvB },
              ].map(({ title, state, setter }) => (
                <div key={title} className="space-y-2.5 rounded-xl border border-slate-800 bg-[#060b18] p-3.5">
                  <div className="text-xs font-semibold text-amber-400">{title}</div>
                  <input
                    value={state.invoice_no}
                    onChange={(e) => setter({ ...state, invoice_no: e.target.value })}
                    placeholder="Invoice No"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    value={state.entity_id}
                    onChange={(e) => setter({ ...state, entity_id: e.target.value })}
                    placeholder="Vendor / Entity ID"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="date"
                    value={state.invoice_date}
                    onChange={(e) => setter({ ...state, invoice_date: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.01"
                      value={state.amount}
                      onChange={(e) => setter({ ...state, amount: Number(e.target.value) })}
                      placeholder="Amount"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      value={state.n_items}
                      onChange={(e) => setter({ ...state, n_items: Number(e.target.value) })}
                      placeholder="Items"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => onRunPair(invA, invB, threshold)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              <GitCompare className="h-4 w-4" />
              {loading ? "Evaluating Pair..." : "Check Duplicate Risk"}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0b1326] p-5 lg:col-span-6">
            {pairResult ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {pairResult.decision === "duplicate_risk" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-1.5 text-sm font-bold text-rose-300 ring-1 ring-rose-500/30">
                        <ShieldAlert className="h-4 w-4" />
                        DUPLICATE RISK ({(pairResult.duplicate_probability * 100).toFixed(1)}%)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-1.5 text-sm font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                        <CheckCircle2 className="h-4 w-4" />
                        NON-DUPLICATE ({(pairResult.duplicate_probability * 100).toFixed(1)}%)
                      </span>
                    )}
                    <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
                      {pairResult.risk_band} RISK
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {pairResult.latency_ms} ms
                    </span>
                    <button
                      type="button"
                      onClick={exportJson}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300 hover:border-amber-500 hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      JSON
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#060b18] p-4">
                  <div className="mb-2.5 flex justify-between text-xs text-slate-400">
                    <span>10 Pairwise Similarity &amp; Rule Features</span>
                    <span className="font-mono text-amber-400">Rule Score: {(pairResult.rule_risk_score * 100).toFixed(1)}%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {pairResult.feature_breakdown.map((f) => (
                      <div key={f.name} className="flex items-center justify-between rounded-lg bg-slate-900/70 px-2.5 py-1.5">
                        <span className="text-slate-400">{f.name}</span>
                        <span className="font-mono font-semibold text-slate-200">{f.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center text-slate-400">
                <Sparkles className="mb-2 h-7 w-7 text-amber-400/70" />
                <p className="text-sm font-medium text-slate-200">Ready for Pairwise Duplicate Audit</p>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  Pilih salah satu preset atau isi Invoice A &amp; Invoice B untuk menghitung skor kemiripan &amp; probabilitas duplikat ONNX CPU.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#0b1326] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Batch CSV Duplicate Invoice Scanner</h2>
              <p className="text-xs text-slate-400">
                Upload CSV daftar invoice (<code className="text-amber-300">invoice_no, entity_id, invoice_date, amount</code>) untuk pemindaian pasangan otomatis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={loadSampleCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Sample AP CSV (8 invoices)
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400">
                <Upload className="h-3.5 w-3.5" />
                Upload CSV
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onRunBatch(f, threshold);
                  }}
                />
              </label>
              {batchResult && (
                <button
                  type="button"
                  onClick={exportBatchCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Flagged Report CSV
                </button>
              )}
            </div>
          </div>

          {batchResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#060b18] p-3">
                  <div className="text-xs text-slate-400">Invoices Loaded</div>
                  <div className="mt-1 text-lg font-bold text-white">{batchResult.total_invoices}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060b18] p-3">
                  <div className="text-xs text-slate-400">Candidate Pairs</div>
                  <div className="mt-1 text-lg font-bold text-sky-400">{batchResult.candidate_pairs_checked}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060b18] p-3">
                  <div className="text-xs text-slate-400">Flagged Duplicates</div>
                  <div className="mt-1 text-lg font-bold text-rose-400">{batchResult.flagged_duplicates}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#060b18] p-3">
                  <div className="text-xs text-slate-400">Scan Latency</div>
                  <div className="mt-1 text-lg font-bold text-amber-400">{batchResult.latency_ms} ms</div>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060b18]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Invoice A</th>
                      <th className="px-3 py-2">Invoice B</th>
                      <th className="px-3 py-2">Entity</th>
                      <th className="px-3 py-2">Amount A / B</th>
                      <th className="px-3 py-2">Inv Sim</th>
                      <th className="px-3 py-2">Prob</th>
                      <th className="px-3 py-2">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {batchResult.results.map((r) => (
                      <tr key={r.pair_id} className="hover:bg-slate-900/40">
                        <td className="px-3 py-2 font-mono text-slate-200">{r.inv_a}</td>
                        <td className="px-3 py-2 font-mono text-slate-200">{r.inv_b}</td>
                        <td className="px-3 py-2 text-slate-300">{r.entity_a}</td>
                        <td className="px-3 py-2 font-mono text-slate-300">${r.amount_a} / ${r.amount_b}</td>
                        <td className="px-3 py-2 font-mono text-slate-300">{(r.inv_no_sim * 100).toFixed(0)}%</td>
                        <td className="px-3 py-2 font-mono font-semibold text-white">{(r.duplicate_probability * 100).toFixed(1)}%</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              r.decision === "duplicate_risk"
                                ? "bg-rose-500/15 text-rose-300"
                                : "bg-emerald-500/15 text-emerald-300"
                            }`}
                          >
                            {r.decision === "duplicate_risk" ? "Duplicate Risk" : "Clean"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
