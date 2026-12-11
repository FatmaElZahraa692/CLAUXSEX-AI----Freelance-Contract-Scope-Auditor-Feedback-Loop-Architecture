import re
from dataclasses import dataclass

@dataclass
class RetrievedChunk:
    filename: str
    text: str
    score: float

def chunk_text(text: str, size: int = 700, overlap: int = 100):
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    chunks, start = [], 0
    while start < len(clean):
        end = min(len(clean), start + size)
        chunks.append(clean[start:end])
        if end == len(clean):
            break
        start = max(start + 1, end - overlap)
    return chunks

class ReferenceRetriever:
    # Small, auditable retrieval index over user-provided reference text.
    def __init__(self, documents):
        self.items = [(name, chunk) for name, text in documents for chunk in chunk_text(text)]
        self.vectorizer = None
        self.matrix = None
        if self.items:
            try:
                from sklearn.feature_extraction.text import TfidfVectorizer
                self.vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english")
                self.matrix = self.vectorizer.fit_transform([x[1] for x in self.items])
            except Exception:
                self.vectorizer = None
                self.matrix = None

    def search(self, query: str, top_k: int = 3):
        if not self.items or not query.strip():
            return []
        scored = []
        if self.vectorizer is not None and self.matrix is not None:
            from sklearn.metrics.pairwise import cosine_similarity
            q = self.vectorizer.transform([query])
            scores = cosine_similarity(q, self.matrix)[0]
            scored = [(i, float(s)) for i, s in enumerate(scores) if s > 0]
        else:
            terms = set(re.findall(r"[a-z0-9]{3,}", query.lower()))
            for i, (_, chunk) in enumerate(self.items):
                words = set(re.findall(r"[a-z0-9]{3,}", chunk.lower()))
                score = len(terms & words) / max(1, len(terms))
                if score:
                    scored.append((i, score))
        scored.sort(key=lambda x: x[1], reverse=True)
        return [RetrievedChunk(self.items[i][0], self.items[i][1], score) for i, score in scored[:top_k]]
