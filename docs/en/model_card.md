# Model Card — InvoiceDuplicate Finder (`rf_classifier` ONNX)

* **Intended Use:** Assist finance/AP teams in flagging potential duplicate invoice pairs for human review before payment execution.
* **Out-of-Scope Use:** Fully automated payment blocking without human oversight, collusive vendor fraud detection, or PDF OCR.
* **Architecture:** `RandomForestClassifier` (160 trees, `max_depth=12`, `class_weight="balanced"`) over 10 standardized pairwise features, exported to `models/invoice_duplicate_finder.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 1,929` pairs):** F1 `1.0000`, PR-AUC `1.0000`, ROC-AUC `1.0000` on a controlled benchmark.
