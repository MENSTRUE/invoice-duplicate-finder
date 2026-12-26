# Reproducibility, Backup & Disaster Recovery

* **Reproducibility:** Global `SEED = 42` in `notebooks/day72_invoiceduplicate_finder.ipynb` with SHA-256 verification via `reports/artifact_manifest.json` (`22/22` verified).
* **Fast Recovery (No Retraining):** Clone the repo, create a Python 3.11 venv in `backend/`, install `requirements.txt`, and run `uvicorn` + `npm run dev`.
* **Full Rebuild:** Re-download UCI Online Retail I & II from the links in `dataset_provenance.md` and re-run the Kaggle notebook.
