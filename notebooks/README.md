# Notebooks — Day 72 InvoiceDuplicate Finder

* **`day72_invoiceduplicate_finder.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Input Path Kaggle:** `/kaggle/input/datasets/wafabila/day-72-dataset/day72_invoiceduplicate_finder`
* **Alur Eksekusi:**
  1. Audit `uci_online_retail_1_invoices.csv` (60.000 baris) & `uci_online_retail_2_invoices.csv` (60.000 baris).
  2. Agregasi line-item ke level invoice unik (`4.282` invoice, buang credit note `C*`).
  3. Split *disjoint* invoice-level 70/15/15 **sebelum** pembentukan pasangan (`0` overlap).
  4. Training & perbandingan 4 model (`baseline_rule_score`, `logreg_scaled`, `rf_classifier`, `mlp_pytorch`), penguncian champion `rf_classifier`.
  5. Evaluasi held-out test (`n=1.929` pasangan), ekspor ONNX CPU, verifikasi paritas (`6.56e-7`), dan pembuatan `day72_invoiceduplicate_finder_artifacts.zip`.
