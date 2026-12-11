# CLAUSEX AI API Contract

Base URL: `http://127.0.0.1:8000`

## Health
`GET /health`

## Upload reference
`POST /api/v1/documents/references`
Multipart field: `file` (PDF, DOCX, TXT, MD).

## List references
`GET /api/v1/documents/references`

## Analyze contract
`POST /api/v1/analyses`
Multipart field: `file`.
Optional query parameters: `additional_hours` (number, default 0), `additional_amount` (number, default 0).

Response includes analysis_id, status, risk_score, risk_level, approval_required, approval_status, findings, extracted_terms, agent_statuses, recommendations, drafts, feedback_iterations, validation_warnings, untrusted_text_scan, and retrieved_references.

## Get analysis
`GET /api/v1/analyses/{analysis_id}`

## Agent activity timeline
`GET /api/v1/analyses/{analysis_id}/events`

## Human approval
`POST /api/v1/analyses/{analysis_id}/approval`
JSON:
```json
{"decision":"approve","reviewer":"Project Owner","note":"Reviewed"}
```

## Delete reference
`DELETE /api/v1/documents/references/{document_id}`

## Frontend notes
- Use `FormData` for file uploads; do not set multipart boundary manually.
- Analysis currently runs synchronously; show a loading state until response returns.
- Then fetch the events endpoint for the activity timeline.
- Events show task/status summaries, not internal chain-of-thought.
