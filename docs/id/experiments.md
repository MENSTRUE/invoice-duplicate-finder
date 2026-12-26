# Desain Eksperimen & Pemilihan Champion

Empat model dibandingkan pada split **Validation (`n = 1.926` pasangan)** dengan metrik penguncian **F1-Score** (tie-breaker: `pr_auc`):

| Model | Val F1 | Val PR-AUC | Val ROC-AUC | Precision | Recall |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`rf_classifier`** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **1.0000** |
| `logreg_scaled` | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 |
| `mlp_pytorch` | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 |
| `baseline_rule_score` | 0.9705 | 0.9999 | 1.0000 | 0.9427 | 1.0000 |

**Alasan Pemilihan:** `rf_classifier` menangkap interaksi non-linear antar 10 fitur kemiripan dengan sempurna pada validasi sekaligus memiliki latensi inferensi ONNX CPU sangat rendah (`0.0170 ms`).
