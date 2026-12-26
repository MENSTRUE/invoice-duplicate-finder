import csv
import io
import json
from pathlib import Path
from typing import Any

from app.inference.engine import InvoiceDuplicateEngine, parse_date


class InvoiceService:
    def __init__(self, engine: InvoiceDuplicateEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_features": len(self.engine.feature_names),
            "feature_names": self.engine.feature_names,
            "default_threshold": self.engine.default_threshold,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
        }

    def check_pair(self, inv_a: dict[str, Any], inv_b: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        return self.engine.check_pair(inv_a, inv_b, threshold=threshold)

    def scan_csv(self, csv_bytes: bytes, threshold: float | None = None, max_invoices: int = 300, max_pairs: int = 1500) -> dict[str, Any]:
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV file must include a header row.")

        lower_map = {c.lower().strip(): c for c in reader.fieldnames if c}

        def pick(row: dict[str, Any], cands: tuple[str, ...], default: str = "") -> str:
            for c in cands:
                if c in lower_map:
                    return str(row.get(lower_map[c], default)).strip()
            return default

        invoices: list[dict[str, Any]] = []
        for row in reader:
            inv_no = pick(row, ("invoice_no", "invoiceno", "invoice", "invoice_id", "id"))
            ent = pick(row, ("entity_id", "vendor_id", "vendor", "customer_id", "customerid"), "UNKNOWN")
            dt_raw = pick(row, ("invoice_date", "invoicedate", "date"), "2026-01-01")
            amt_raw = pick(row, ("amount", "total", "value", "nominal"), "0")
            items_raw = pick(row, ("n_items", "items", "quantity", "qty"), "1")
            cty = pick(row, ("country", "region"), "United Kingdom") or "United Kingdom"

            if not inv_no:
                continue
            try:
                amt = float(amt_raw)
                if amt <= 0:
                    continue
                dt = parse_date(dt_raw)
                n_items = max(1, int(float(items_raw)))
            except ValueError:
                continue

            invoices.append({
                "invoice_no": inv_no,
                "entity_id": ent or "UNKNOWN",
                "invoice_date": dt,
                "amount": amt,
                "n_items": n_items,
                "country": cty,
            })
            if len(invoices) >= max_invoices:
                break

        if len(invoices) < 2:
            raise ValueError("CSV must contain at least 2 valid invoices (invoice_no, entity_id, invoice_date, amount).")

        # Candidate blocking: compare pairs that share entity OR have amount within 10% OR share 4-char prefix
        candidate_pairs: list[tuple[dict[str, Any], dict[str, Any]]] = []
        n = len(invoices)
        for i in range(n):
            a = invoices[i]
            for j in range(i + 1, n):
                b = invoices[j]
                same_ent = a["entity_id"].upper() == b["entity_id"].upper()
                rel_amt = abs(a["amount"] - b["amount"]) / max(a["amount"], b["amount"], 1.0)
                same_pref = a["invoice_no"][:4].upper() == b["invoice_no"][:4].upper()
                if same_ent or rel_amt <= 0.10 or same_pref:
                    candidate_pairs.append((a, b))
                    if len(candidate_pairs) >= max_pairs:
                        break
            if len(candidate_pairs) >= max_pairs:
                break

        thr = self.engine.default_threshold if threshold is None else float(threshold)
        results, latency_ms = self.engine.score_pairs_batch(candidate_pairs, threshold=thr)
        flagged = sum(1 for r in results if r["decision"] == "duplicate_risk")

        return {
            "total_invoices": len(invoices),
            "candidate_pairs_checked": len(candidate_pairs),
            "flagged_duplicates": flagged,
            "threshold": round(thr, 4),
            "results": results[:100],
            "latency_ms": latency_ms,
        }
