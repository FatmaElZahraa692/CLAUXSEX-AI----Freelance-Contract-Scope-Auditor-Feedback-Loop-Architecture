import re
from app.agents.base import BaseAgent, AgentResult

class ClauseScopeExtractor(BaseAgent):
    name = "extractor"
    PATTERNS = {
        "payment_terms": r"(?im)^.*(?:payment|payable|invoice|deposit|advance|net\s+\d+).*$",
        "deadlines": r"(?im)^.*(?:deadline|due date|delivery date|deliver by|within \d+ days|milestone).*$",
        "revisions": r"(?im)^.*(?:revision|revisions|unlimited changes|unlimited edits|feedback rounds).*$",
        "deliverables": r"(?im)^.*(?:deliverable|source code|design files|final files|handover|deliver).*$",
        "scope": r"(?im)^.*(?:scope of work|out of scope|additional work|change request|statement of work|SOW).*$",
        "termination": r"(?im)^.*(?:termination|terminate|cancellation|cancel).*$"
    }
    def run(self, context):
        text = context["contract_text"]
        terms = {}
        for key, pattern in self.PATTERNS.items():
            matches = [re.sub(r"\s+", " ", m).strip() for m in re.findall(pattern, text)]
            terms[key] = list(dict.fromkeys(matches))[:20]
        terms["monetary_amounts"] = list(dict.fromkeys(re.findall(r"(?i)(?:\$|USD\s*)\s?\d[\d,]*(?:\.\d{1,2})?", text)))
        terms["hour_mentions"] = list(dict.fromkeys(re.findall(r"(?i)\b\d+(?:\.\d+)?\s*(?:hours?|hrs?)\b", text)))
        terms["missing_sections"] = [k for k in ("payment_terms", "deadlines", "deliverables") if not terms[k]]
        return AgentResult("completed", "Extracted contract terms and identified missing sections.", {"extracted_terms": terms})
