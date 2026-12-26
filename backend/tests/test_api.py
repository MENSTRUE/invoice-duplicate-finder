from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_features"] == 10


def test_metrics_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/v1/metrics")
        assert res.status_code == 200
        data = res.json()
        assert "test_metrics" in data
        assert "onnx_validation" in data


def test_check_pair_duplicate():
    payload = {
        "invoice_a": {
            "invoice_no": "536365",
            "entity_id": "17850",
            "invoice_date": "2026-11-10",
            "amount": 139.12,
            "n_items": 7,
            "country": "United Kingdom",
        },
        "invoice_b": {
            "invoice_no": "536365-A",
            "entity_id": "17850",
            "invoice_date": "2026-11-12",
            "amount": 139.12,
            "n_items": 7,
            "country": "United Kingdom",
        },
        "risk_threshold": 0.50,
    }
    with TestClient(app) as client:
        res = client.post("/api/v1/check-pair", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["decision"] == "duplicate_risk"
        assert data["duplicate_probability"] >= 0.50
        assert len(data["feature_breakdown"]) == 10


def test_check_pair_non_duplicate():
    payload = {
        "invoice_a": {
            "invoice_no": "536365",
            "entity_id": "17850",
            "invoice_date": "2026-11-10",
            "amount": 139.12,
            "n_items": 7,
            "country": "United Kingdom",
        },
        "invoice_b": {
            "invoice_no": "892104",
            "entity_id": "13047",
            "invoice_date": "2026-12-01",
            "amount": 985.50,
            "n_items": 22,
            "country": "France",
        },
    }
    with TestClient(app) as client:
        res = client.post("/api/v1/check-pair", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["decision"] == "non_duplicate"
        assert data["duplicate_probability"] < 0.50


def test_scan_csv_batch():
    csv_body = (
        "invoice_no,entity_id,invoice_date,amount,n_items,country\n"
        "536365,17850,2026-11-10,139.12,7,United Kingdom\n"
        "536365-A,17850,2026-11-11,139.12,7,United Kingdom\n"
        "536401,15862,2026-11-15,420.50,12,United Kingdom\n"
    )
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/scan-csv",
            files={"file": ("invoices.csv", csv_body.encode("utf-8"), "text/csv")},
            data={"risk_threshold": "0.50"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_invoices"] == 3
        assert data["flagged_duplicates"] >= 1
