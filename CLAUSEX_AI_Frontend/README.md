# CLAUSEX AI — Frontend & UI Engineering

Interactive React + TypeScript + Tailwind CSS + Framer Motion + Three.js frontend for the **CLAUSEX AI** Freelance Contract & Scope Auditor.

## Features Implemented
- **Three 3D Interactive Robot Characters (Three.js WebGL + 2.5D Fallback)**:
  - `01 · NEXUS-01` (Clause & Scope Extractor)
  - `02 · AEGIS-02` (Risk & Pricing Auditor)
  - `03 · LEXIS-03` (Negotiation & Redline Drafter)
  - Cursor gaze tracking, click/hover reactions, inter-agent energy handoff conduits, and a live Feedback Loop arc.
- **Light / Dark Mode & Bilingual UI (English LTR / العربية RTL)**: Instant theme & language switchers persisted in `localStorage`.
- **Agent Activity & Communication Timeline**: Live status deck, safety guardrail badges, and filterable structured event timeline (`GET /api/v1/analyses/{id}/events`).
- **Document Upload & Reference Knowledge Base**: Drag-and-drop contract upload with client-side validation, scope-change threshold inputs (`additional_hours`, `additional_amount`), quick demo launchers, and RAG-lite reference policy management.
- **Contract Viewer**: Untrusted-data document view with highlighted risk snippets, prompt-injection isolation badges, and structured extracted clauses.
- **Risk Dashboard & Human Approval Gate**: Animated risk score gauge, severity distribution, RAG-lite source excerpts, validation warnings, and explicit human approval submission.
- **Redline Suggestions Interface**: Side-by-side flagged contract wording vs. suggested alternative clauses with copy-to-clipboard and negotiation checklist.
- **Reports & Analytics**: KPI summary, findings distribution chart, SQLite audit history table, Markdown/JSON export, and print-friendly report view.

## Run Locally (For New Machines)
1. Ensure **Node.js 18+ (LTS)** is installed (`node -v`, `npm -v`).
2. Start the FastAPI backend in `../CLAUSEX_AI_Backend` on `http://127.0.0.1:8000` (see the root `README.md`).
3. Install frontend dependencies and start Vite:
```powershell
npm install
npm run dev
```
4. Open `http://localhost:5173` in your browser.

## Test & Build
```powershell
npm test
npm run build
```
