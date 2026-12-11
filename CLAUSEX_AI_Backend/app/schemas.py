from pydantic import BaseModel, Field
from typing import Any, Literal

class Finding(BaseModel):
    type: str
    severity: Literal["low", "medium", "high"]
    title: str
    evidence: str
    recommendation: str
    source_references: list[str] = Field(default_factory=list)

class ApprovalRequest(BaseModel):
    decision: Literal["approve", "reject"]
    reviewer: str = Field(min_length=1, max_length=120)
    note: str | None = Field(default=None, max_length=2000)

class ReferenceUploadResponse(BaseModel):
    document_id: str
    filename: str
    extracted_characters: int
    status: str = "indexed"
