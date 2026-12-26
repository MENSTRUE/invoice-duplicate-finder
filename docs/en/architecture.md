# System Architecture & API Contracts

* **Backend (`backend/app/`):** Modular FastAPI service (`routes` → `services` → `inference` → `ONNX Runtime CPU`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS + Vite client (`src/services/api.ts`).
* **Core Endpoints:** `GET /health`, `GET /api/v1/metrics`, `POST /api/v1/check-pair`, and `POST /api/v1/scan-csv` (up to 5 MB / 300 invoices / 1,500 candidate pairs).
