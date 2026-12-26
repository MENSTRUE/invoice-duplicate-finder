# Troubleshooting

* **Joblib version error:** Install `scikit-learn==1.6.1` in `backend/.venv`.
* **Frontend shows `API Offline`:** Ensure FastAPI is running on `http://127.0.0.1:8000/health` and CORS includes `http://localhost:5173`.
* **HTTP 422 on CSV scan:** Ensure at least 2 valid invoice rows with `invoice_no`, `entity_id`, `invoice_date`, and `amount > 0`.
