# Day 72 — InvoiceDuplicate Finder: Duplicate Invoice Risk & Pairwise Similarity Engine (ONNX CPU)

> **100 Days of Projects (Day 72/100)** · **Repository:** `https://github.com/MENSTRUE/invoice-duplicate-finder`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-f59e0b)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**InvoiceDuplicate Finder** adalah mesin deteksi risiko duplikat invoice berbasis *pairwise similarity* dan *rule + ML scoring* yang berjalan di **ONNX Runtime CPU** (`0.0170 ms` median per pasangan), dilengkapi **FastAPI Backend**, **React/TypeScript Studio** (*Pairwise Invoice Check* & *Batch CSV Duplicate Scanner*), **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Invoice duplikat (nomor sama, tambahan sufiks seperti `-A`, prefiks `INV-`, salah ketik digit, atau selisih tanggal/nominal tipis) dapat menyebabkan pembayaran ganda (*double payment*) jika pemeriksaan manual pada tim *Accounts Payable* (AP) / finance ops lemah.
* **Champion Model:** `rf_classifier` (`RandomForestClassifier(n_estimators=160, max_depth=12, class_weight="balanced")`) — dipilih murni pada split **Validation** (`F1 = 1.0000`, `PR-AUC = 1.0000`, `ROC-AUC = 1.0000`).
* **Held-Out Test (`n = 1.929` pasangan pada benchmark terkontrol):** **F1 = `1.0000`** (95% Bootstrap CI `1.0000 – 1.0000`), **PR-AUC = `1.0000`**, **ROC-AUC = `1.0000`**. *(Lihat [Batasan Klaim](#10-claim-boundaries-known-limitations--security) terkait sifat benchmark terkontrol).*
* **Zero-Leakage Audit:** Agregasi line-item ke level invoice unik (`4.282` invoice, *credit note* `C*` dibuang) lalu pemisahan *disjoint* berdasarkan `invoice_key` (`train: 2.997` | `val: 642` | `test: 643`, **`cross_split_invoice_overlap = 0`**) **sebelum** pembentukan pasangan duplikat & *hard-negative*.
* **ONNX CPU Parity:** `models/invoice_duplicate_finder.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 6.56e-7` (`passed: true`), median latensi **`0.0170 ms`**.

![InvoiceDuplicate Finder Studio — Pairwise Check](assets/screenshots/Screenshot%202026-12-26%20192206.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): pasangan invoice `536365` vs `536365-A` (entity `17850`, selisih 2 hari, nominal identik `139.12`) ditandai sebagai `DUPLICATE RISK (100.0%) · HIGH RISK` dalam `3.381 ms` dengan `Rule Score: 96.1%`.*

![InvoiceDuplicate Finder Studio — Secondary View](assets/screenshots/Screenshot%202026-12-26%20192423.png)
*Tangkapan layar aktual tampilan kedua InvoiceDuplicate Finder Studio pada sesi verifikasi lokal.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Tim *Accounts Payable* (AP) dan operasional keuangan UMKM/korporat sering memproses ratusan hingga ribuan tagihan vendor. Penagihan ulang dengan perubahan kecil pada nomor invoice (mis. `536365` → `536365-A` atau `INV-536365`), selisih tanggal 1–5 hari, atau sedikit perbedaan pembulatan nominal kerap lolos dari pemeriksaan *exact-match* sederhana di spreadsheet.

### Target Users & Use Cases
1. **Tim Finance / Accounts Payable (AP):** Memeriksa dua invoice mencurigakan secara berdampingan (*Pairwise Check*) atau memindai file CSV tagihan bulanan (*Batch CSV Scanner*) untuk menghasilkan laporan *flagged duplicates*.
2. **Developer / Internal Auditor:** Mengintegrasikan endpoint REST `/api/v1/check-pair` & `/api/v1/scan-csv` atau CLI `scripts/scan_invoices.py` ke alur kontrol internal tanpa ketergantungan GPU.
3. **Researcher / Reviewer:** Mengaudit alur *zero-leakage invoice-level split*, transparansi 10 fitur kemiripan, serta paritas numerik ONNX CPU.

### Objectives, Scope & Non-Goals
* **In-Scope:** Penilaian risiko duplikat berbasis 10 fitur *pairwise* (`amount_abs_diff`, `amount_rel_diff`, `amount_exact_match`, `same_entity`, `days_diff`, `inv_no_sim`, `inv_no_prefix_match`, `item_count_diff`, `same_country`, `rule_risk_score`), *candidate blocking* pada CSV hingga 300 invoice / 1.500 pasangan, kontrol *Risk Threshold*, dan ekspor laporan JSON/CSV.
* **Non-Goals:** Bukan sistem ERP/AP otomatis yang memblokir transfer bank secara langsung, tidak melakukan OCR dari PDF/gambar invoice, dan bukan detektor *fraud* vendor kolusif.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Pemeriksaan duplikat manual / *exact-match* pada spreadsheet; agregasi 120.000 baris transaksi retail UCI menjadi 4.282 invoice unik dan perbandingan 4 model di Kaggle. |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`F1 1.0000` pada benchmark terkontrol), ONNX CPU tervalidasi (`0.0170 ms`), Backend FastAPI (`5/5 pytest passed`), Frontend React/TS (`npm run build` sukses + 2 live screenshots), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Validasi pada dataset AP/ERP berlabel duplikat nyata (*real-world AP ground truth*), ekstraksi otomatis dari PDF invoice (OCR), autentikasi API, dan integrasi Docker Compose. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU (`check-pair` & `scan-csv`), `GET /health`, `GET /api/v1/metrics`, `POST /api/v1/check-pair`, `POST /api/v1/scan-csv`, UI React/TS, `pytest` (5/5), `vite build`, CLI `scripts/scan_invoices.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Evaluasi pada data AP/ERP perusahaan dengan label duplikat asli (*non-mutated*), *load testing* skala puluhan ribu invoice, dan deployment cloud publik.
* 📋 **Direncanakan:** *Blocking* berbasis *Locality-Sensitive Hashing* (LSH) untuk skala > 10.000 invoice, *feedback loop* auditor AP, dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[CSV Invoices / Pair Form] --> B[React + TypeScript Studio :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[Candidate Blocking & 10 Pairwise Features]
  D --> E[StandardScaler: feature_scaler.joblib]
  E --> F[ONNX Runtime CPU: invoice_duplicate_finder.onnx]
  F --> G[Risk Score + Band + Flagged Report JSON/CSV]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diunduh ulang langsung dari UCI:

| File di Kaggle Input | Peran | Sumber Hulu Asli | Lisensi | Baris Line-Item |
| :--- | :--- | :--- | :--- | ---: |
| `uci_online_retail_1_invoices.csv` | **Korpus Utama 1** (Diagregasi ke level invoice) | [UCI Machine Learning Repository: Online Retail (ID 352)](https://archive.ics.uci.edu/dataset/352/online+retail) | **CC BY 4.0** | 60.000 |
| `uci_online_retail_2_invoices.csv` | **Korpus Utama 2** (Diagregasi ke level invoice) | [UCI Machine Learning Repository: Online Retail II (ID 502)](https://archive.ics.uci.edu/dataset/502/online+retail+ii) | **CC BY 4.0** | 60.000 |
| `dataset_sources.txt` | Catatan sumber hulu | [Kaggle Dataset: wafabila/day-72-dataset](https://www.kaggle.com/datasets/wafabila/day-72-dataset) | Mengikuti sumber hulu | — |

### Pembersihan, Agregasi & Zero-Leakage Invoice-Level Split
* **Agregasi Invoice:** `line_amount = Quantity * Price` diagregasi per `(invoice_no, entity_id)`, *credit notes*/pembatalan (`C*`) dan nilai `<= 0` dibuang, lalu dideduplikasi berdasarkan `invoice_key` → menghasilkan **`4.282` invoice unik**.
* **Disjoint Invoice-Level Split (70/15/15, `SEED=42`) SEBELUM Generasi Pasangan:**
  * `train`: **2.997** invoice → **8.991** pasangan (`2.997` duplikat / `5.994` non-duplikat)
  * `val`: **642** invoice → **1.926** pasangan (`642` duplikat / `1.284` non-duplikat)
  * `test`: **643** invoice → **1.929** pasangan (`643` duplikat / `1.286` non-duplikat)
  * **`cross_split_invoice_overlap`: `0`** (`verified_disjoint: true` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).
* **Skema Generasi Pasangan Per Split:** Untuk setiap invoice unik dibuat 3 pasangan: (1) 1 pasangan positif duplikat/near-duplicate (exact, sufiks `-A`, prefiks `INV-`, transposisi digit, `/1`, selisih tanggal 0–7 hari, atau drift nominal ±1,5%), (2) 1 *hard negative* pada entitas yang sama, dan (3) 1 negatif lintas entitas.

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Distribusi `rule_risk_score` (kiri) dan `inv_no_sim` (kanan) pada pasangan split train antara `Non-Duplicate` dan `Duplicate Risk`.*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan Model pada Validation Split (`n = 1.926` pasangan)
`StandardScaler` di-`fit` **hanya pada split `train`**. Champion dikunci murni pada **Validation F1-Score** tertinggi (tie-breaker: `pr_auc`).

| Model | Trainable | Val F1 | Val PR-AUC | Val ROC-AUC | Val Precision | Val Recall | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`rf_classifier`** | Ya | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **Champion (Locked on Val)** |
| `logreg_scaled` | Ya | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 | Pembanding Linear |
| `mlp_pytorch` | Ya | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 | Pembanding Neural (PyTorch) |
| `baseline_rule_score` | Tidak | 0.9705 | 0.9999 | 1.0000 | 0.9427 | 1.0000 | Baseline Aturan (`thr=0.75`) |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` (kiri) dan perbandingan Validation F1-Score lintas 4 model (kanan).*

### Hasil Final Held-Out Test (`n = 1.929` pasangan, dievaluasi satu kali)
* **F1-Score:** **`1.0000`** (95% Bootstrap CI: `1.0000 – 1.0000`)
* **PR-AUC:** **`1.0000`** | **ROC-AUC:** **`1.0000`**
* **Per-Kelas (`reports/test_per_class_metrics.csv`):** `non_duplicate` (`n=1.286`, F1 `1.0000`) dan `duplicate_risk` (`n=643`, F1 `1.0000`), `0` kesalahan pada benchmark terkontrol (`reports/test_errors_top.csv`).

![Held-Out Test Confusion Matrix and Feature Importances](assets/plots/03_test_evaluation.png)
*Confusion matrix held-out test (kiri) dan bobot kepentingan fitur `rf_classifier` (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi checksum SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`22/22` artefak terverifikasi 100%**).

* **Model ONNX:** `models/invoice_duplicate_finder.onnx` (`IR=10`, `Opset=17`, input `pair_features` bertipe `float32[batch, 10]`).
* **Scaler & Metadata:** `models/feature_scaler.joblib` (memerlukan `scikit-learn==1.6.1`), `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 6.5565e-7` (`passed: true`), median latensi CPU **`0.0170 ms`**.

---

## 8. Struktur Repository Aktual

```text
invoice-duplicate-finder/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day72_invoiceduplicate_finder.ipynb
├── models/
│   ├── README.md
│   ├── invoice_duplicate_finder.onnx
│   ├── feature_scaler.joblib
│   ├── rf_classifier.joblib
│   ├── logreg_scaled.joblib
│   ├── mlp_pytorch.pt
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/ (Screenshot 2026-12-26 192206.png, Screenshot 2026-12-26 192423.png)
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── scan_invoices.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/invoice-duplicate-finder.git
cd invoice-duplicate-finder

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Pemindaian Cepat via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/scan_invoices.py --csv invoices.csv --out flagged_pairs.csv --threshold 0.50
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Interpretasi Jujur atas `F1 = 1.0000` (Controlled Benchmark):** Skor sempurna `1.0000` dicapai pada *benchmark* terkontrol di mana pasangan positif dibangkitkan melalui mutasi realistis atas invoice asli UCI. Performanya pada data AP/ERP perusahaan dengan pola duplikat organik yang lebih kompleks (mis. penggabungan *split invoice*, beda mata uang, atau vendor dengan nama alias berbeda) **belum dievaluasi** dan tidak boleh diasumsikan mencapai 100%.
* **Batas Blocking & Kapasitas CSV:** Endpoint `/api/v1/scan-csv` membatasi maksimal `300` invoice dan `1.500` pasangan kandidat (maks. file `5 MB`) demi menjaga latensi interaktif.
* **Prototipe Penelitian:** Aplikasi ini adalah prototipe portofolio siap demo lokal, **bukan** sistem produksi *enterprise* (belum ada autentikasi, *rate limiting*, atau penyimpanan database).
* **Privasi:** Inferensi berjalan 100% lokal di CPU; file CSV yang diunggah diproses di memori dan tidak ditulis ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Kedua dataset hulu UCI Online Retail (ID 352 & ID 502) berlisensi **CC BY 4.0**.
