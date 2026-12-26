# Frontend — InvoiceDuplicate Finder Studio (React 18 + TypeScript + Tailwind CSS)

Antarmuka web interaktif yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Fitur Utama
* **Navbar (`src/components/Navbar.tsx`):** Indikator status live `ONNX Ready · rf_classifier` dari `GET /health`.
* **MetricsBar (`src/components/MetricsBar.tsx`):** Menampilkan metrik nyata dari `GET /api/v1/metrics` (`1.0000` F1 controlled benchmark, `0 Overlap`, `0.0170 ms`).
* **InvoiceStudio (`src/components/InvoiceStudio.tsx`):**
  * **Tab Pairwise Invoice Check:** 4 preset realistis (*Exact Duplicate*, *Suffix / Typo Duplicate*, *Slight Amount Drift*, *Legit Distinct Invoice*), form berdampingan Invoice A & B, slider *Risk Threshold* (`30%–95%`), breakdown 10 fitur + `Rule Score`, dan **Export JSON**.
  * **Tab Batch CSV Duplicate Scanner:** Tombol **Load Sample AP CSV (8 invoices)**, upload `.csv`, KPI ringkas, tabel pasangan berisiko, dan **Export Flagged Report CSV**.

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih dalam `1.93s`.
