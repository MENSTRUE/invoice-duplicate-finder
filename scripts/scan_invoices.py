import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import InvoiceDuplicateEngine  # noqa: E402
from app.services.invoice_service import InvoiceService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 72 — InvoiceDuplicate Finder CLI (ONNX CPU)")
    parser.add_argument("--csv", required=True, dest="csv_in", help="Input CSV file of invoices")
    parser.add_argument("--out", dest="csv_out", help="Output CSV path for flagged duplicate pairs")
    parser.add_argument("--threshold", type=float, default=0.50, help="Duplicate risk threshold (default: 0.50)")
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    args = parser.parse_args()

    engine = InvoiceDuplicateEngine(models_dir=ROOT / "models", default_threshold=args.threshold)
    engine.load()
    service = InvoiceService(engine=engine, reports_dir=ROOT / "reports")

    in_path = Path(args.csv_in)
    res = service.scan_csv(in_path.read_bytes(), threshold=args.threshold)

    if args.csv_out and res["results"]:
        out_path = Path(args.csv_out)
        with out_path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=list(res["results"][0].keys()))
            writer.writeheader()
            writer.writerows(res["results"])

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Invoices Scanned : {res['total_invoices']}")
        print(f"Candidate Pairs  : {res['candidate_pairs_checked']}")
        print(f"Flagged Risk     : {res['flagged_duplicates']} (threshold={res['threshold']*100:.0f}%)")
        print(f"Latency          : {res['latency_ms']} ms")


if __name__ == "__main__":
    main()
