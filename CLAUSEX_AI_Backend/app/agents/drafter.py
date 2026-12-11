from app.agents.base import BaseAgent, AgentResult

class NegotiationRedlineDrafter(BaseAgent):
    name = "drafter"
    CLAUSES = {
        "unlimited_revisions": "The project fee includes up to two (2) consolidated revision rounds. Additional revisions or changes to approved requirements will be handled through a written change request and may incur additional fees.",
        "missing_payment_terms": "The client will pay the agreed deposit before work begins, with remaining payments due at the milestones specified in the Statement of Work. Deliverables and source files will be transferred according to the agreed payment schedule.",
        "missing_deadlines": "The parties will agree in writing on milestone dates, client feedback periods, and delivery dependencies before project commencement.",
        "code_before_payment": "Ownership and transfer of final source code will occur after receipt of all payments due under the agreed milestone schedule, subject to the parties' written agreement.",
        "scope_creep": "Work is limited to the deliverables expressly listed in the Statement of Work. Any additional feature, revision, or deliverable requires a written change request describing the impact on fees and timeline.",
        "missing_deliverables": "The Statement of Work will list each deliverable, its format, acceptance criteria, and the process and period for client review."
    }
    def run(self, context):
        findings = context.get("findings", [])
        drafts = [{"finding_type": f["type"],
                   "suggested_clause": self.CLAUSES.get(f["type"], "Clarify this term in writing and align it with the agreed Statement of Work."),
                   "disclaimer": "Suggested wording only; obtain qualified legal review before use."}
                  for f in findings]
        return AgentResult("completed", f"Prepared {len(drafts)} suggested clause(s).",
                           {"drafts": drafts, "recommendations": [f["recommendation"] for f in findings]})
