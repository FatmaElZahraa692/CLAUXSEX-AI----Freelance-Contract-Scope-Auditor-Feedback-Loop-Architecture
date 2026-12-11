import re
from app.agents.base import BaseAgent, AgentResult

class RiskPricingAuditor(BaseAgent):
    name = "auditor"
    def run(self, context):
        terms, text = context["extracted_terms"], context["contract_text"]
        findings = []
        def add(kind, severity, title, evidence, recommendation, refs=None):
            findings.append({"type": kind, "severity": severity, "title": title,
                "evidence": evidence[:700], "recommendation": recommendation, "source_references": refs or []})
        m = re.search(r"(?i)unlimited\s+(?:revisions|changes|edits)|(?:revisions|changes|edits)\s+without\s+limit", text)
        if m:
            add("unlimited_revisions", "high", "Unlimited revisions", m.group(0),
                "Define a fixed number of included revision rounds and price additional rounds separately.")
        if not terms.get("payment_terms"):
            add("missing_payment_terms", "high", "Payment terms are missing", "No clear payment schedule was extracted.",
                "Specify deposit, milestone payments, due dates, and late-payment handling.")
        if not terms.get("deadlines"):
            add("missing_deadlines", "medium", "Delivery timeline is unclear", "No clear deadline or milestone date was extracted.",
                "Add dated milestones, dependencies, and acceptance windows.")
        m = re.search(r"(?is)(?:deliver|provide|transfer|hand over).{0,80}(?:source code|full code).{0,100}(?:before|prior to).{0,40}(?:payment|paid)", text)
        if m:
            add("code_before_payment", "high", "Source code requested before payment", m.group(0),
                "Tie source-code transfer to agreed payment milestones and final payment receipt.")
        if re.search(r"(?i)all work|anything requested|any additional work|all changes", text):
            add("scope_creep", "medium", "Potentially open-ended scope",
                "The contract contains broad wording that may expand the agreed scope.",
                "Define included deliverables and require written change requests for additional work.")
        refs = context.get("retrieved_references", [])
        if refs:
            ref_text = " ".join(r["text"] for r in refs)
            if re.search(r"(?i)50%|deposit|advance payment", ref_text) and re.search(r"(?i)100%\s+after|payment after completion|pay after delivery", text):
                add("payment_policy_conflict", "medium", "Payment terms may conflict with reference policy",
                    "Contract payment wording differs from a retrieved payment-policy passage.",
                    "Review the agreed payment policy and align the contract with approved terms.",
                    [r["filename"] for r in refs[:2]])
        if "deliverables" in terms.get("missing_sections", []):
            add("missing_deliverables", "medium", "Deliverables are not explicit",
                "No clear deliverables wording was extracted.",
                "List each deliverable, file format, acceptance criteria, and handover condition.")
        return AgentResult("completed", f"Audited contract and produced {len(findings)} finding(s).", {"findings": findings})
