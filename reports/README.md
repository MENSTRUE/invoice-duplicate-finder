# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day72_invoiceduplicate_finder.ipynb`:
* `experiment_config.json`: Seed, hyperparameter, daftar 10 fitur, dan URL sumber dataset UCI.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 2 file CSV UCI.
* `dataset_audit.json` & `split_summary.csv`: Jumlah invoice unik dan distribusi pasangan pada `train/val/test`.
* `leakage_audit.json`: Bukti `cross_split_invoice_overlap = 0` (`verified_disjoint: true`).
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 4 model dan penguncian champion `rf_classifier`.
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi final held-out test (`n = 1.929` pasangan).
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 6.56e-7`, `median_ms_cpu = 0.0170 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 22 artefak.
