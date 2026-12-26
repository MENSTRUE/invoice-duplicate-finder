# Evaluasi Held-Out Test & Error Analysis

* **Ukuran Test Set:** `1.929` pasangan (`643` duplikat / `1.286` non-duplikat) dari `643` invoice unik yang tidak pernah muncul di `train` maupun `val`.
* **Metrik Agregat:** F1 `1.0000` (95% CI `1.0000–1.0000`), PR-AUC `1.0000`, ROC-AUC `1.0000`.
* **Interpretasi Jujur:** Nol kesalahan (`reports/test_errors_top.csv` kosong) menunjukkan batas pemisah antar 10 fitur kemiripan sangat tegas pada skema mutasi terkontrol. Validasi lanjutan pada data AP berlabel organik tetap wajib sebelum penggunaan produksi.
* **Verifikasi ONNX CPU:** `max_abs_diff = 6.56e-7` pada 64 sampel test, median latensi `0.0170 ms`.
