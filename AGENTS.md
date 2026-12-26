# AGENTS.md — Engineering Rules for AI Coding Agents (Day 72: InvoiceDuplicate Finder)

## 1. Project Context & Source-of-Truth Priority
Proyek ini adalah **Day 72/100 — InvoiceDuplicate Finder** (Duplicate Invoice Risk & Pairwise Similarity Engine, ONNX CPU).
Urutan prioritas *source-of-truth*:
1. Artefak aktual hasil eksekusi (`models/model_metadata.json`, `reports/test_metrics.json`, `reports/leakage_audit.json`, `reports/onnx_validation.json`, `reports/artifact_manifest.json`).
2. Kode sumber aktual (`backend/app/`, `frontend/src/`, `scripts/`, `notebooks/day72_invoiceduplicate_finder.ipynb`).
3. Dokumentasi (`README.md`, `docs/id/`, `docs/en/`).

## 2. Filesystem Invariants (Fixed Standard)
* **DILARANG** menghapus atau mengganti nama folder utama: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
* **DILARANG** membuat folder `datasets/` atau meng-commit dataset mentah ke Git.
* **DILARANG** mengubah urutan 10 fitur `FEATURE_NAMES` pada `backend/app/inference/engine.py` tanpa melatih ulang dan memvalidasi ulang `models/invoice_duplicate_finder.onnx`.

## 3. Scientific Integrity & Prohibited Actions
* Jangan pernah mengklaim bahwa `F1 = 1.0000` berarti deteksi 100% sempurna di lingkungan ERP/AP dunia nyata — selalu cantumkan bahwa itu adalah hasil **controlled benchmark**.
* Jangan mengarang metrik atau mengklaim fitur berhasil sebelum `python -m pytest -v` dan `npm run build` lulus.
* Jangan melakukan *retraining* jika `models/invoice_duplicate_finder.onnx` dan `models/feature_scaler.joblib` sudah lolos verifikasi SHA-256.

## 4. Coding, Testing & Security Standards
* **Backend (`backend/`):** Python 3.11, FastAPI, Pydantic v2, `scikit-learn==1.6.1`, `onnxruntime` CPU. Wajib lulus `python -m pytest -v`.
* **Frontend (`frontend/`):** React 18, TypeScript strict, Vite, Tailwind CSS. Wajib lulus `npm run build`.
* **Security:** Validasi ekstensi `.csv`, batas 5 MB, dan batas maksimal pasangan kandidat; jangan menyimpan data invoice ke disk.

## 5. Documentation Synchronization & Git Hygiene
* Sinkronkan `README.md`, README komponen, `docs/id/`, dan `docs/en/` secara setara setiap kali ada perubahan.
* Gunakan *Conventional Commits* (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
