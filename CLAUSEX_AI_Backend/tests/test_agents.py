from app.agents.extractor import ClauseScopeExtractor
from app.agents.auditor import RiskPricingAuditor
from app.agents.drafter import NegotiationRedlineDrafter

def test_extractor_finds_payment_and_revisions():
    result = ClauseScopeExtractor().run({"contract_text": "Payment: 50% deposit. Two revisions included."})
    assert result.data["extracted_terms"]["payment_terms"]
    assert result.data["extracted_terms"]["revisions"]

def test_auditor_flags_unlimited_revisions():
    terms = {"payment_terms": ["50% deposit"], "deadlines": ["Delivery by June 10"], "missing_sections": []}
    result = RiskPricingAuditor().run({"contract_text": "Unlimited revisions are included.", "extracted_terms": terms})
    assert any(f["type"] == "unlimited_revisions" for f in result.data["findings"])

def test_drafter_generates_alternative_clause():
    result = NegotiationRedlineDrafter().run({"findings": [{"type": "unlimited_revisions", "recommendation": "Limit revisions."}]})
    assert "two (2)" in result.data["drafts"][0]["suggested_clause"]
