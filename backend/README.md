# Backend — InvoiceDuplicate Finder (FastAPI + ONNX Runtime CPU)

Backend modular berbasis **FastAPI** untuk menjalankan inferensi *pairwise duplicate risk* menggunakan `models/invoice_duplicate_finder.onnx` (`CPUExecutionProvider`) dan menyajikan metrik audit dari `reports/`.

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `InvoiceDuplicateEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Kalkulasi 10 fitur kemiripan (`compute_pair_features`), penskalaan `StandardScaler` (`feature_scaler.joblib`), dan inferensi ONNX CPU.
* `app/services/invoice_service.py`: Logika *candidate blocking* CSV (berbagi `entity_id`, selisih nominal `<= 10%`, atau prefiks 4 karakter sama) dan agregasi laporan.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/invoices.py`: `POST /api/v1/check-pair` dan `POST /api/v1/scan-csv`.
* `app/schemas/invoice.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`rf_classifier`), dan 10 nama fitur. |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` (`test_metrics`, `leakage_audit`, `onnx_validation`, dll.). |
| `POST` | `/api/v1/check-pair` | Evaluasi risiko duplikat antara `invoice_a` dan `invoice_b` + breakdown 10 fitur. |
| `POST` | `/api/v1/scan-csv` | Upload multipart `.csv` (maks. 5 MB, 300 invoice, 1.500 pasangan kandidat). |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 6.38s` (Python 3.11.9, Windows).
