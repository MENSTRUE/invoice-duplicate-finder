# Deployment Guide & Readiness Checklist

* **Configuration:** Copy `.env.example` to `.env` to set `HOST`, `PORT`, `CORS_ORIGINS`, `RISK_THRESHOLD`, and `VITE_API_BASE_URL`.
* **Production Readiness (Planned):** Add HTTPS reverse proxy, API authentication, rate limiting, and scalable blocking (e.g., LSH/DB indexing) for > 10,000 invoices.
