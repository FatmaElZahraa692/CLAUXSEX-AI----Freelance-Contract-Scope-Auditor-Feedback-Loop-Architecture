# CLAUSEX AI — Backend & AI Engineering

A handover-ready backend for the CLAUSEX AI freelance contract and SOW auditor.

## Included
- FastAPI REST API and interactive Swagger docs
- Three specialized agents: Extractor, Risk & Pricing Auditor, Negotiation & Redline Drafter
- Bounded Feedback Loop orchestrator
- Structured Agent Activity Log and handoff events
- RAG-lite retrieval over uploaded reference documents (TF-IDF/cosine similarity, with lexical fallback)
- Input validation, human-approval threshold, and untrusted-document guardrails
- SQLite persistence for analyses, events, references, and approval records
- PDF, DOCX, TXT, and Markdown ingestion
- Automated tests, demo contracts, API contract, architecture notes, and sequential handover checklist

## Important scope note
This is an academic issue-spotting prototype, not legal advice. The default agents are deterministic and run without a paid API key so that the demo is reproducible. A future LLM provider can be added behind the agent interfaces without changing the frontend API contract.

## Requirements
Python 3.10+

## Run
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Open http://127.0.0.1:8000/docs and http://127.0.0.1:8000/health

## Demo workflow
1. Upload a reference file to `POST /api/v1/documents/references`.
2. Upload a contract to `POST /api/v1/analyses`.
3. Read the result from the response or `GET /api/v1/analyses/{analysis_id}`.
4. Read the Agent Activity Log from `GET /api/v1/analyses/{analysis_id}/events`.
5. If approval is required, record a human decision using `POST /api/v1/analyses/{analysis_id}/approval`.

## Test
```bash
pytest -q
```

## Configuration
Copy `.env.example` to `.env` if you want to change database, retry, upload, or approval settings.

## Limitations and deployment notes
- Scanned/image-only PDFs need OCR; OCR is not included.
- Similarity retrieval is lightweight and does not constitute legal interpretation.
- The analysis endpoint is synchronous; the frontend should show a loading state.
- Agent events are safe task/status summaries, not hidden model reasoning.
- Restrict CORS origins to the deployed frontend before production.
- Human approval records a decision; the backend does not sign, send, or modify contracts.
