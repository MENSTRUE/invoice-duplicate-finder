# Troubleshooting

* **Error saat load `feature_scaler.joblib`:** Pastikan menggunakan `scikit-learn==1.6.1` di `backend/.venv`.
* **Status `API Offline` di Frontend:** Pastikan backend aktif di `http://127.0.0.1:8000/health` dan `CORS_ORIGINS` mengizinkan `http://localhost:5173`.
* **Error `422` saat upload CSV:** Pastikan CSV memiliki minimal 2 baris invoice valid dengan kolom `invoice_no`, `entity_id`, `invoice_date`, dan `amount > 0`.
