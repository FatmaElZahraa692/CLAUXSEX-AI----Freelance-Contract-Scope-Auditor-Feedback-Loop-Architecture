# CLAUSEX AI — Backend Architecture

## Workflow
1. Frontend uploads contract to `POST /api/v1/analyses`.
2. API validates extension, size, and content, then extracts text.
3. Untrusted-text guardrail scans for common prompt-injection-like phrases. All document content remains untrusted data regardless of scan result.
4. RAG-lite retrieves relevant passages from user-uploaded reference documents.
5. Extractor structures clauses and key fields.
6. Validation checks missing payment and delivery information.
7. Auditor evaluates risk and compares retrieved reference context.
8. Bounded feedback loop requests re-checks when required sections are missing; it never fabricates missing terms.
9. Drafter generates suggested alternative wording.
10. Approval guardrail marks declared scope changes over configured thresholds for human review.
11. Results and activity events are stored in SQLite and returned through the API.

## Agents
- Extractor: contract text to structured fields.
- Auditor: issue spotting and reference comparison.
- Drafter: suggested wording and negotiation recommendations.

## Feedback Loop
Default retry count is 2 and hard-capped at 5. Each retry produces an activity event. In this deterministic baseline, extraction is repeated against the same source to establish bounded orchestration. It does not magically recover absent facts. A future LLM-backed extractor may use the same hook for targeted re-interpretation or clarification.

## Agent Activity Log
Each event includes agent, event_type, status, message, details, and timestamp. These are operational summaries and safe handoff messages, not hidden model reasoning.

## Risk score
Transparent heuristic, not a calibrated legal probability:
- Severity base: low 10, medium 35, high 65
- Add 5 per finding, capped at 25
- Clamp to 100
- low < 30, medium 30–64, high >= 65
