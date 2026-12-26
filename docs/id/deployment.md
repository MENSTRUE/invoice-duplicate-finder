# Panduan Deployment & Readiness Checklist

* **Konfigurasi (`.env.example`):** `HOST`, `PORT`, `CORS_ORIGINS`, `MODELS_DIR`, `REPORTS_DIR`, `RISK_THRESHOLD`, `VITE_API_BASE_URL`.
* **Deployment Lokal:** `uvicorn app.main:app --host 0.0.0.0 --port 8000` (backend) dan `npm run build` → `frontend/dist/` (frontend).
* **Readiness Checklist Produksi (Belum Diimplementasikan):** Tambahkan reverse proxy HTTPS, autentikasi API/SSO, *rate limiting*, dan integrasi *database/queue* untuk pemindaian > 10.000 invoice.
