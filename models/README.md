# Models Registry — Day 72 InvoiceDuplicate Finder

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day72_invoiceduplicate_finder.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `invoice_duplicate_finder.onnx` | Champion `rf_classifier` (`IR=10`, `Opset=17`, input `pair_features` `[batch, 10]`) | **Aktif (ONNX Runtime CPU)** |
| `feature_scaler.joblib` | `StandardScaler` (di-fit khusus pada train) + daftar 10 nama fitur & kelas | **Aktif (Preprocessing)** |
| `model_metadata.json` | Metadata champion, metrik held-out test, dan hasil validasi ONNX | **Aktif (Metadata)** |
| `rf_classifier.joblib` | Checkpoint scikit-learn Random Forest | Arsip eksperimen |
| `logreg_scaled.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |
| `mlp_pytorch.pt` | State dict pembanding PyTorch MLP | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`22/22` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/scan_invoices.py`.
