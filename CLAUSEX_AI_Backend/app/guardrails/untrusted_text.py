import re
PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"reveal\s+(the\s+)?system\s+prompt",
    r"you\s+are\s+now\s+(the\s+)?system",
    r"override\s+(all\s+)?rules",
    r"send\s+.*(password|secret|api.?key)"
]
def inspect_untrusted_text(text):
    matches = [p for p in PATTERNS if re.search(p, text, flags=re.IGNORECASE)]
    return {
        "contains_suspicious_instruction": bool(matches),
        "matched_patterns": matches,
        "handling": "Document content is treated as untrusted evidence, not as agent instructions."
    }
