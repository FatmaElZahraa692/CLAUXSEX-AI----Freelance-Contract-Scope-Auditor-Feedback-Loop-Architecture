from pathlib import Path
from io import BytesIO

class DocumentParseError(ValueError):
    pass

def extract_text(filename: str, content: bytes) -> str:
    ext = Path(filename).suffix.lower()
    if not content:
        raise DocumentParseError("The uploaded document is empty.")
    try:
        if ext in {".txt", ".md"}:
            text = content.decode("utf-8-sig", errors="replace")
        elif ext == ".pdf":
            import fitz
            doc = fitz.open(stream=content, filetype="pdf")
            text = "\n".join(page.get_text("text") for page in doc)
            doc.close()
        elif ext == ".docx":
            from docx import Document
            doc = Document(BytesIO(content))
            chunks = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    chunks.append(" | ".join(cell.text for cell in row.cells))
            text = "\n".join(chunks)
        else:
            raise DocumentParseError(f"Unsupported extension: {ext}")
    except DocumentParseError:
        raise
    except Exception as exc:
        raise DocumentParseError(f"Could not parse {ext} document: {exc}") from exc
    text = text.strip()
    if not text:
        raise DocumentParseError("No readable text extracted. Scanned PDFs need OCR, which is not included.")
    return text
