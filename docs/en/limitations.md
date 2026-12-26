# Limitations & Claim Boundaries

1. **Controlled Benchmark (`F1 = 1.0000`):** Positive duplicates are generated via controlled mutations; real-world ERP/AP duplicate accuracy is not yet evaluated.
2. **CSV Scale Limits:** Capped at 300 invoices and 1,500 candidate pairs per request in this local prototype.
3. **Scikit-Learn Pinning:** `models/feature_scaler.joblib` requires `scikit-learn==1.6.1`.
4. **Feature Scope:** Operates on structured invoice fields only (no PDF/OCR or line-item NLP).
