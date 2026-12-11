import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Analysis, AgentEvent, ReferenceDocument, ApprovalRecord
from app.schemas import ApprovalRequest, ReferenceUploadResponse
from app.config import get_settings
from app.guardrails.validation import validate_upload
from app.guardrails.approval import requires_human_approval
from app.services.document_parser import extract_text, DocumentParseError
from app.orchestrator.feedback_loop import FeedbackLoopOrchestrator

router = APIRouter(prefix="/api/v1", tags=["CLAUSEX"])

def add_event(db, analysis_id, agent, event_type, status, message, details=None):
    db.add(AgentEvent(analysis_id=analysis_id, agent=agent, event_type=event_type,
                      status=status, message=message, details=details))
    db.commit()

def serialize_analysis(row):
    result = row.result_json or {}
    statuses = {}
    for agent in ("extractor", "auditor", "drafter"):
        events = [e for e in row.events if e.agent == agent]
        statuses[agent] = {"status": events[-1].status if events else "pending",
                           "summary": events[-1].message if events else None}
    return {"analysis_id": row.id, "filename": row.filename, "status": row.status,
            "risk_score": row.risk_score, "risk_level": row.risk_level,
            "approval_required": row.approval_required, "approval_status": row.approval_status,
            "findings": result.get("findings", []), "extracted_terms": result.get("extracted_terms", {}),
            "agent_statuses": statuses, "recommendations": result.get("recommendations", []),
            "drafts": result.get("drafts", []), "feedback_iterations": result.get("feedback_iterations", 0),
            "validation_warnings": result.get("validation_warnings", []),
            "untrusted_text_scan": result.get("untrusted_text_scan", {}),
            "retrieved_references": result.get("retrieved_references", [])}

@router.get("/documents/references")
def list_references(db: Session = Depends(get_db)):
    return [{"document_id": r.id, "filename": r.filename, "characters": len(r.text)}
            for r in db.query(ReferenceDocument).order_by(ReferenceDocument.created_at.desc()).all()]

@router.post("/documents/references", response_model=ReferenceUploadResponse)
async def upload_reference(file: UploadFile = File(...), db: Session = Depends(get_db)):
    settings = get_settings()
    content = await file.read()
    filename = Path(file.filename or "reference.txt").name
    try:
        validate_upload(filename, content, settings.allowed_extension_set, settings.max_upload_mb)
        text = extract_text(filename, content)
    except DocumentParseError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    doc_id = str(uuid.uuid4())
    db.add(ReferenceDocument(id=doc_id, filename=filename, text=text))
    db.commit()
    return {"document_id": doc_id, "filename": filename, "extracted_characters": len(text), "status": "indexed"}

@router.delete("/documents/references/{document_id}")
def delete_reference(document_id: str, db: Session = Depends(get_db)):
    row = db.get(ReferenceDocument, document_id)
    if not row:
        raise HTTPException(status_code=404, detail="Reference document not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True, "document_id": document_id}

@router.post("/analyses")
async def create_analysis(file: UploadFile = File(...), additional_hours: float = 0,
                          additional_amount: float = 0, db: Session = Depends(get_db)):
    settings = get_settings()
    content = await file.read()
    filename = Path(file.filename or "contract.txt").name
    try:
        validate_upload(filename, content, settings.allowed_extension_set, settings.max_upload_mb)
        contract_text = extract_text(filename, content)
    except DocumentParseError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    analysis_id = "AUD-" + uuid.uuid4().hex[:10].upper()
    row = Analysis(id=analysis_id, filename=filename, status="processing")
    db.add(row)
    db.commit()
    refs = db.query(ReferenceDocument).all()
    ref_docs = [(r.filename, r.text) for r in refs]
    def emit(agent, event_type, status, message, details=None):
        add_event(db, analysis_id, agent, event_type, status, message, details)
    try:
        result = FeedbackLoopOrchestrator(settings.max_feedback_retries).run(contract_text, ref_docs, emit)
        approval = requires_human_approval(float(additional_hours), float(additional_amount),
                                            settings.approval_hours, settings.approval_amount)
        row.status, row.risk_score, row.risk_level = "completed", result["risk_score"], result["risk_level"]
        row.approval_required = approval
        row.approval_status = "pending" if approval else "not_required"
        row.result_json = result
        db.commit()
        emit("guardrails", "approval_threshold_check", "approval_required" if approval else "passed",
             "Human approval is required for this declared scope change." if approval else "No approval threshold exceeded.",
             {"additional_hours": additional_hours, "additional_amount": additional_amount,
              "hour_threshold": settings.approval_hours, "amount_threshold": settings.approval_amount})
        return serialize_analysis(row)
    except Exception as exc:
        row.status = "failed"
        db.commit()
        emit("orchestrator", "workflow_failed", "failed", "Analysis failed; inspect backend logs.",
             {"error_type": type(exc).__name__})
        raise HTTPException(status_code=500, detail="Analysis failed. Check backend logs for diagnostics.")

@router.get("/analyses")
def list_analyses(db: Session = Depends(get_db)):
    rows = db.query(Analysis).order_by(Analysis.created_at.desc()).all()
    return [{"analysis_id": r.id, "filename": r.filename, "status": r.status,
             "risk_score": r.risk_score, "risk_level": r.risk_level,
             "approval_required": r.approval_required, "created_at": r.created_at.isoformat()} for r in rows]

@router.get("/analyses/{analysis_id}")
def get_analysis(analysis_id: str, db: Session = Depends(get_db)):
    row = db.get(Analysis, analysis_id)
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return serialize_analysis(row)

@router.get("/analyses/{analysis_id}/events")
def get_events(analysis_id: str, db: Session = Depends(get_db)):
    row = db.get(Analysis, analysis_id)
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    return [{"id": e.id, "analysis_id": e.analysis_id, "agent": e.agent, "event_type": e.event_type,
             "status": e.status, "message": e.message, "details": e.details,
             "created_at": e.created_at.isoformat()} for e in row.events]

@router.post("/analyses/{analysis_id}/approval")
def decide_approval(analysis_id: str, payload: ApprovalRequest, db: Session = Depends(get_db)):
    row = db.get(Analysis, analysis_id)
    if not row:
        raise HTTPException(status_code=404, detail="Analysis not found.")
    if not row.approval_required:
        raise HTTPException(status_code=409, detail="This analysis does not require approval.")
    if row.approval_status != "pending":
        raise HTTPException(status_code=409, detail="An approval decision has already been recorded.")
    row.approval_status = "approved" if payload.decision == "approve" else "rejected"
    db.add(ApprovalRecord(analysis_id=analysis_id, decision=payload.decision,
                          reviewer=payload.reviewer, note=payload.note))
    db.commit()
    add_event(db, analysis_id, "human_approval", "approval_decision", row.approval_status,
              f"Human reviewer recorded decision: {row.approval_status}.",
              {"reviewer": payload.reviewer, "note": payload.note})
    return {"analysis_id": analysis_id, "approval_status": row.approval_status}
