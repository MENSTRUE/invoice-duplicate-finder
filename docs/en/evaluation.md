# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `1,929` pairs (`643` duplicates / `1,286` non-duplicates) built from `643` strictly unseen invoices.
* **Metrics:** F1 `1.0000` (95% CI `1.0000–1.0000`), PR-AUC `1.0000`, ROC-AUC `1.0000`.
* **Honest Interpretation:** Zero errors reflect clean separability on controlled synthetic duplicate mutations; real-world ERP/AP labeled duplicate performance remains unverified and requires external validation.
* **ONNX CPU Parity:** `max_abs_diff = 6.56e-7`, median CPU latency **`0.0170 ms`**.
