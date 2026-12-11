# Sequential Handover Checklist

## Backend owner — before handover
- [ ] Create Python virtual environment and install requirements.
- [ ] Run `pytest -q`; include actual test result in handover notes.
- [ ] Start `uvicorn app.main:app --reload`.
- [ ] Verify `/health` and `/docs`.
- [ ] Upload sample reference documents.
- [ ] Run good and failure demo contracts.
- [ ] Verify activity log contains all three agents.
- [ ] Verify approval flow for a threshold-exceeding change.
- [ ] Deliver ZIP with README, API contract, architecture, and `.env.example`.

## Frontend owner — after handover
- [ ] Build React + TypeScript UI and visual design system.
- [ ] Implement three robot representations and agent activity timeline.
- [ ] Integrate reference upload and contract analysis endpoints.
- [ ] Render findings, risk score, extracted terms, drafts, and approval state.
- [ ] Implement loading, validation, and API error states.
- [ ] Test end-to-end against this backend.
- [ ] Restrict CORS to frontend origin before deployment.
