from app.agents.extractor import ClauseScopeExtractor
from app.agents.auditor import RiskPricingAuditor
from app.agents.drafter import NegotiationRedlineDrafter
from app.guardrails.untrusted_text import inspect_untrusted_text
from app.guardrails.validation import validate_extracted_terms
from app.services.retrieval import ReferenceRetriever

class FeedbackLoopOrchestrator:
    def __init__(self, max_retries=2):
        self.max_retries = max(0, min(int(max_retries), 5))
        self.extractor = ClauseScopeExtractor()
        self.auditor = RiskPricingAuditor()
        self.drafter = NegotiationRedlineDrafter()

    def run(self, contract_text, reference_documents, emit):
        emit("orchestrator", "workflow_started", "running", "Contract audit workflow started.")
        untrusted = inspect_untrusted_text(contract_text)
        emit("guardrails", "untrusted_text_scan",
             "warning" if untrusted["contains_suspicious_instruction"] else "passed",
             "Instruction-like text detected and retained as untrusted content." if untrusted["contains_suspicious_instruction"] else "No common injection patterns detected.",
             untrusted)
        retriever = ReferenceRetriever(reference_documents)
        retrieved = retriever.search(contract_text[:2500], top_k=5)
        refs = [{"filename": r.filename, "text": r.text, "score": round(r.score, 4)} for r in retrieved]
        emit("rag_lite", "reference_search", "completed", f"Retrieved {len(refs)} reference chunk(s).",
             {"retrieved_count": len(refs), "sources": [r["filename"] for r in refs]})
        extracted = self.extractor.run({"contract_text": contract_text})
        terms = extracted.data["extracted_terms"]
        emit("extractor", "agent_completed", "completed", extracted.summary,
             {"extracted_fields": list(terms.keys())})
        warnings = validate_extracted_terms(terms)
        emit("guardrails", "input_validation", "warning" if warnings else "passed",
             "Required information check completed.", {"warnings": warnings})
        iterations, findings = 0, []
        while True:
            audit = self.auditor.run({"contract_text": contract_text, "extracted_terms": terms,
                                      "retrieved_references": refs})
            findings = audit.data["findings"]
            emit("auditor", "audit_iteration", "completed",
                 f"Audit iteration {iterations + 1}: {len(findings)} finding(s).",
                 {"iteration": iterations + 1, "finding_count": len(findings)})
            if terms.get("missing_sections") and iterations < self.max_retries:
                iterations += 1
                missing = terms["missing_sections"]
                targeted_query = " ".join({
                    "payment_terms": "payment deposit invoice due date milestone payment",
                    "deadlines": "delivery deadline milestone date acceptance timeline",
                    "deliverables": "deliverables scope of work handover acceptance criteria"
                }.get(section, section) for section in missing)
                extra = retriever.search(targeted_query, top_k=3)
                known = {(r["filename"], r["text"]) for r in refs}
                added = [{"filename": r.filename, "text": r.text, "score": round(r.score, 4)}
                         for r in extra if (r.filename, r.text) not in known]
                refs.extend(added)
                emit("orchestrator", "feedback_request", "rechecking",
                     "Auditor requested targeted reference retrieval for missing contract context. Missing contract facts remain unfilled.",
                     {"iteration": iterations, "missing_sections": missing,
                      "additional_reference_chunks": len(added),
                      "additional_sources": [r["filename"] for r in added]})
                # Re-run the audit with the newly retrieved evidence; do not invent contract terms.
                continue
            break
        drafted = self.drafter.run({"findings": findings})
        emit("drafter", "agent_completed", "completed", drafted.summary,
             {"draft_count": len(drafted.data["drafts"])})
        severity_base = {"low": 10, "medium": 35, "high": 65}
        score = min(100, max([severity_base[f["severity"]] for f in findings], default=5) + min(25, len(findings) * 5))
        level = "high" if score >= 65 else "medium" if score >= 30 else "low"
        emit("orchestrator", "workflow_completed", "completed", "Contract audit workflow completed.",
             {"risk_score": score, "risk_level": level, "feedback_iterations": iterations})
        return {"extracted_terms": terms, "findings": findings, "drafts": drafted.data["drafts"],
                "recommendations": drafted.data["recommendations"], "risk_score": score,
                "risk_level": level, "feedback_iterations": iterations, "validation_warnings": warnings,
                "untrusted_text_scan": untrusted,
                "retrieved_references": [{"filename": r["filename"], "score": r["score"], "excerpt": r["text"][:300]} for r in refs]}
