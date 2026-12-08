# CLAUSEX AI — Freelance Contract & Scope Auditor

A full-stack multi-agent AI web application that helps freelancers and project owners review client contracts and Statements of Work (SOW). It extracts structured clauses, cross-checks terms against reference policies using RAG-lite, runs a bounded Feedback Loop, drafts alternative redline clauses, and enforces safety guardrails with a Human-in-the-Loop approval gate.

> **Disclaimer:** CLAUSEX AI is an academic assistance and issue-spotting tool, not a substitute for a qualified lawyer or formal legal advice.

---

## Project Structure

- `CLAUSEX_AI_Backend/` — Python + FastAPI backend, 3 deterministic agents (`Extractor`, `Auditor`, `Drafter`), bounded Feedback Loop orchestrator, TF-IDF RAG-lite retrieval, SQLite persistence, and guardrails.
- `CLAUSEX_AI_Frontend/` — React + TypeScript + Tailwind CSS + Framer Motion + Three.js 3D interactive multi-agent UI (Light/Dark mode + English/Arabic RTL support).

---

## Prerequisites (Install Once)

Before running the project on a new machine, make sure you have:
1. **Python 3.10+** — check with `python --version`
2. **Node.js 18+ (LTS)** — check with `node -v` and `npm -v`

---

## How to Run the Project (Step-by-Step)

You need **two terminals** running at the same time (one for the Backend, one for the Frontend).

### Step 1: Clone or Download the Repository
```bash
git clone https://github.com/FatmaElZahraa692/CLAUXSEX-AI----Freelance-Contract-Scope-Auditor-Feedback-Loop-Architecture.git
cd "CLAUXSEX-AI----Freelance-Contract-Scope-Auditor-Feedback-Loop-Architecture"
```

---

### Step 2: Start the Backend (`CLAUSEX_AI_Backend`)

Open **Terminal 1 (PowerShell on Windows)**:

```powershell
cd CLAUSEX_AI_Backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

> **macOS / Linux:** replace the activation line with `source .venv/bin/activate`.
>
> **Windows PowerShell tip:** If `Activate.ps1` is blocked by execution policy, run:
> `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`
> then run `.\.venv\Scripts\Activate.ps1` again.

When the backend starts successfully, you can verify it at:
- Health check: `http://127.0.0.1:8000/health`
- Interactive API docs (Swagger): `http://127.0.0.1:8000/docs`

---

### Step 3: Start the Frontend (`CLAUSEX_AI_Frontend`)

Keep Terminal 1 running, and open **Terminal 2 (PowerShell)**:

```powershell
cd CLAUSEX_AI_Frontend
npm install
npm run dev
```

*(Optional)* Copy `.env.example` to `.env` inside `CLAUSEX_AI_Frontend/` if you change the backend URL from `http://127.0.0.1:8000`. By default, Vite proxies `/api` and `/health` to `http://127.0.0.1:8000`.

Open the app in your browser at:
**`http://localhost:5173`**

---

## Quick Demo Walkthrough

1. Check the top-right status badge — it should say **`FastAPI Connected`**.
2. In **Reference Knowledge Base** (bottom-left), click **Add Policy** and upload the sample policies from `CLAUSEX_AI_Backend/sample_documents/`:
   - `payment_policy.md`
   - `pricing_policy.md`
3. In **Analyze Contract / SOW** (top-left), either:
   - Upload `good_contract.txt` or `risky_contract.txt` from `CLAUSEX_AI_Backend/sample_documents/` (or any `.pdf`, `.docx`, `.txt`, `.md` file), **or**
   - Click **`Test Good Contract`** / **`Test Risky + Injection`** for a 1-click demo.
4. *(Optional)* Enter **Additional Hours** > `5` or **Additional USD** > `500` to trigger the **Human Approval Gate**, then open **Risk Dashboard** to approve or reject the scope change.
5. Watch the **3D Robot Agents** (`NEXUS-01`, `AEGIS-02`, `LEXIS-03`) animate and interact, then explore:
   - **Agents & Timeline** (handoffs, feedback loops, guardrails)
   - **Contract Viewer** (extracted terms & highlighted evidence)
   - **Risk Dashboard** (score gauge, RAG-lite excerpts, human approval)
   - **Redline Drafts** (side-by-side suggested wording)
   - **Reports & Analytics** (history & Markdown/JSON/Print export)
6. Use the top bar buttons anytime to switch between **Dark / Light Mode** and **English / العربية (RTL)**.

---

## Running Automated Tests

**Backend tests (11 tests):**
```powershell
cd CLAUSEX_AI_Backend
python -m pytest -q
```

**Frontend tests & production build (4 tests):**
```powershell
cd CLAUSEX_AI_Frontend
npm test
npm run build
```
