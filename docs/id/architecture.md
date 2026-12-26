# Arsitektur Sistem & Kontrak API

* **Backend (`backend/app/`):** FastAPI modular (`routes` → `services` → `inference` → `ONNX Runtime CPU`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS + Vite (`src/services/api.ts`).
* **Kontrak Utama:**
  * `POST /api/v1/check-pair`: Input `invoice_a`, `invoice_b`, dan `risk_threshold` opsional → Output probabilitas, `decision`, `risk_band` (`HIGH`/`MEDIUM`/`LOW`), `rule_risk_score`, breakdown 10 fitur, dan `latency_ms`.
  * `POST /api/v1/scan-csv`: Input multipart `.csv` (maks. 5 MB) → *Candidate blocking* otomatis hingga 300 invoice / 1.500 pasangan → Output daftar pasangan terurut berdasarkan risiko tertinggi.
