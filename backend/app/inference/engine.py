import json
import time
from datetime import datetime
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort

FEATURE_NAMES = [
    "amount_abs_diff",
    "amount_rel_diff",
    "amount_exact_match",
    "same_entity",
    "days_diff",
    "inv_no_sim",
    "inv_no_prefix_match",
    "item_count_diff",
    "same_country",
    "rule_risk_score",
]


def parse_date(dt_str: str) -> datetime:
    s = str(dt_str).strip()
    for fmt in ("%Y-%m-%d", "%Y/%m/%d", "%d/%m/%Y", "%m/%d/%Y", "%Y-%m-%d %H:%M:%S"):
        try:
            return datetime.strptime(s[:19], fmt)
        except ValueError:
            continue
    return datetime.fromisoformat(s[:10])


def compute_pair_features(a: dict[str, Any], b: dict[str, Any]) -> list[float]:
    amt_a, amt_b = float(a["amount"]), float(b["amount"])
    abs_diff = abs(amt_a - amt_b)
    rel_diff = abs_diff / max(abs(amt_a), abs(amt_b), 1.0)
    exact_amt = 1.0 if abs_diff < 1e-2 else 0.0
    same_ent = 1.0 if str(a["entity_id"]).upper() == str(b["entity_id"]).upper() else 0.0
    dt_a = a["invoice_date"] if isinstance(a["invoice_date"], datetime) else parse_date(a["invoice_date"])
    dt_b = b["invoice_date"] if isinstance(b["invoice_date"], datetime) else parse_date(b["invoice_date"])
    days_diff = abs((dt_a - dt_b).days)
    inv_a, inv_b = str(a["invoice_no"]).upper(), str(b["invoice_no"]).upper()
    inv_sim = SequenceMatcher(None, inv_a, inv_b).ratio()
    prefix_match = 1.0 if inv_a[:4] == inv_b[:4] else 0.0
    item_diff = abs(float(a.get("n_items", 1)) - float(b.get("n_items", 1)))
    same_cty = 1.0 if str(a.get("country", "UK")).upper() == str(b.get("country", "UK")).upper() else 0.0

    rule_score = (
        0.35 * same_ent
        + 0.30 * max(0.0, 1.0 - min(rel_diff, 1.0))
        + 0.20 * inv_sim
        + 0.15 * max(0.0, 1.0 - min(days_diff / 30.0, 1.0))
    )
    return [
        round(abs_diff, 4),
        round(rel_diff, 6),
        exact_amt,
        same_ent,
        float(days_diff),
        round(inv_sim, 6),
        prefix_match,
        round(item_diff, 4),
        same_cty,
        round(rule_score, 6),
    ]


def to_risk_band(prob: float) -> str:
    if prob >= 0.75:
        return "HIGH"
    if prob >= 0.40:
        return "MEDIUM"
    return "LOW"


class InvoiceDuplicateEngine:
    def __init__(self, models_dir: Path, default_threshold: float = 0.50) -> None:
        self.models_dir = models_dir
        self.default_threshold = default_threshold
        self.ready = False
        self.champion_model = "rf_classifier"
        self.input_name = "pair_features"
        self.feature_names: list[str] = list(FEATURE_NAMES)
        self.scaler = None
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        scaler_path = self.models_dir / "feature_scaler.joblib"
        onnx_path = self.models_dir / "invoice_duplicate_finder.onnx"
        meta_path = self.models_dir / "model_metadata.json"

        bundle = joblib.load(scaler_path)
        self.scaler = bundle["scaler"]
        self.feature_names = list(bundle.get("feature_names", FEATURE_NAMES))

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "rf_classifier"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.ready = True

    def _score_matrix(self, raw_features: np.ndarray) -> np.ndarray:
        assert self.ready and self.session is not None and self.scaler is not None
        x_scaled = self.scaler.transform(raw_features.astype(np.float32)).astype(np.float32)
        outs = self.session.run(None, {self.input_name: x_scaled})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)[:, 1]
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = (e / e.sum(axis=1, keepdims=True))[:, 1]
        return probs

    def check_pair(self, inv_a: dict[str, Any], inv_b: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)
        feats = compute_pair_features(inv_a, inv_b)
        prob = float(self._score_matrix(np.array([feats], dtype=np.float32))[0])
        decision = "duplicate_risk" if prob >= thr else "non_duplicate"
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)

        return {
            "duplicate_probability": round(prob, 6),
            "decision": decision,
            "risk_band": to_risk_band(prob),
            "threshold": round(thr, 4),
            "rule_risk_score": feats[-1],
            "feature_breakdown": [
                {"name": name, "value": val} for name, val in zip(self.feature_names, feats)
            ],
            "latency_ms": latency_ms,
        }

    def score_pairs_batch(self, pairs: list[tuple[dict[str, Any], dict[str, Any]]], threshold: float | None = None) -> tuple[list[dict[str, Any]], float]:
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)
        if not pairs:
            return [], 0.0

        feat_rows = [compute_pair_features(a, b) for a, b in pairs]
        probs = self._score_matrix(np.array(feat_rows, dtype=np.float32))

        results = []
        for idx, ((a, b), feats, p) in enumerate(zip(pairs, feat_rows, probs), start=1):
            prob = float(p)
            results.append({
                "pair_id": idx,
                "inv_a": str(a["invoice_no"]),
                "inv_b": str(b["invoice_no"]),
                "entity_a": str(a["entity_id"]),
                "entity_b": str(b["entity_id"]),
                "amount_a": round(float(a["amount"]), 2),
                "amount_b": round(float(b["amount"]), 2),
                "days_diff": int(feats[4]),
                "inv_no_sim": round(float(feats[5]), 4),
                "rule_risk_score": round(float(feats[9]), 4),
                "duplicate_probability": round(prob, 6),
                "risk_band": to_risk_band(prob),
                "decision": "duplicate_risk" if prob >= thr else "non_duplicate",
            })

        results.sort(key=lambda r: (r["duplicate_probability"], r["rule_risk_score"]), reverse=True)
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        return results, latency_ms
