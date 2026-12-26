# Scripts — Local CLI Utilities

* **`scan_invoices.py`**: Utilitas CLI untuk memindai CSV daftar invoice langsung dari terminal menggunakan ONNX CPU tanpa menjalankan server FastAPI.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/scan_invoices.py --csv sample_invoices.csv --out flagged_pairs.csv --threshold 0.50
python scripts/scan_invoices.py --csv sample_invoices.csv --json
```
