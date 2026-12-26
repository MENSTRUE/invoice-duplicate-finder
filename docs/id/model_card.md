# Model Card — InvoiceDuplicate Finder (`rf_classifier` ONNX)

* **Intended Use:** Membantu tim finance/AP memprioritaskan pasangan invoice yang berisiko duplikat untuk ditinjau manusia sebelum pembayaran dilakukan.
* **Out-of-Scope Use:** Pemblokiran pembayaran otomatis tanpa review manusia, deteksi penipuan kolusif, atau OCR dokumen PDF.
* **Arsitektur:** `RandomForestClassifier` (160 pohon, `max_depth=12`, `class_weight="balanced"`) di atas 10 fitur *pairwise* terstandarisasi, diekspor ke `models/invoice_duplicate_finder.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 1.929` pasangan):** F1 `1.0000`, PR-AUC `1.0000`, ROC-AUC `1.0000` pada *controlled benchmark*.
* **Risiko & Bias:** Pasangan positif dibentuk lewat mutasi terkontrol atas invoice retail UCI; pola duplikat ERP/AP nyata yang lebih bervariasi belum dievaluasi.
