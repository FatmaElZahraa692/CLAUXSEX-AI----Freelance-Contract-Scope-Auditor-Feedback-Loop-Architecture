from pathlib import Path
from app.services.document_parser import DocumentParseError

def validate_upload(filename, content, allowed_extensions, max_mb):
    ext = Path(filename).suffix.lower()
    if ext not in allowed_extensions:
        raise DocumentParseError(f"File type '{ext}' is not allowed.")
    if len(content) > max_mb * 1024 * 1024:
        raise DocumentParseError(f"File exceeds the {max_mb} MB upload limit.")
    if not content:
        raise DocumentParseError("Uploaded file is empty.")
    if len(content.strip()) < 20:
        raise DocumentParseError("Document is too short to analyze.")

def validate_extracted_terms(terms):
    warnings = []
    if not terms.get("payment_terms"):
        warnings.append("Payment terms are missing or could not be reliably extracted.")
    if not terms.get("deadlines"):
        warnings.append("Delivery dates or milestones are missing or could not be reliably extracted.")
    return warnings
