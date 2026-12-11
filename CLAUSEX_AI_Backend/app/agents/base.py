from dataclasses import dataclass, field
from typing import Any

@dataclass
class AgentResult:
    status: str
    summary: str
    data: dict[str, Any] = field(default_factory=dict)

class BaseAgent:
    name = "base"
    def run(self, context: dict[str, Any]) -> AgentResult:
        raise NotImplementedError
