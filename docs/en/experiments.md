# Experiment Design & Champion Selection

Four models were evaluated on the **Validation split (`n = 1,926` pairs)** locked on **F1-Score** (tie-breaker: `pr_auc`):

| Model | Val F1 | Val PR-AUC | Val ROC-AUC | Precision | Recall |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`rf_classifier`** | **1.0000** | **1.0000** | **1.0000** | **1.0000** | **1.0000** |
| `logreg_scaled` | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 |
| `mlp_pytorch` | 0.9977 | 1.0000 | 1.0000 | 0.9953 | 1.0000 |
| `baseline_rule_score` | 0.9705 | 0.9999 | 1.0000 | 0.9427 | 1.0000 |
