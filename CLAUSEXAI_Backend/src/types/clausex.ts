export type AgentKey = 'extractor' | 'auditor' | 'drafter';

export type TimelineAgentKey =
  | AgentKey
  | 'orchestrator'
  | 'guardrails'
  | 'rag_lite'
  | 'human_approval';

export type RobotVisualState =
  | 'waiting'
  | 'working'
  | 'rechecking'
  | 'completed'
  | 'needs_review'
  | 'blocked';

export type RiskLevel = 'low' | 'medium' | 'high';

export type ApprovalStatus =
  | 'not_required'
  | 'pending'
  | 'approved'
  | 'rejected';

export interface AgentStatusInfo {
  status: string;
  summary: string | null;
}

export interface Finding {
  type: string;
  severity: RiskLevel;
  title: string;
  evidence: string;
  recommendation: string;
  source_references: string[];
}

export interface DraftClause {
  finding_type: string;
  suggested_clause: string;
  disclaimer: string;
}

export interface ExtractedTerms {
  payment_terms: string[];
  deadlines: string[];
  revisions: string[];
  deliverables: string[];
  scope: string[];
  termination: string[];
  monetary_amounts: string[];
  hour_mentions: string[];
  missing_sections: string[];
}

export interface UntrustedTextScan {
  contains_suspicious_instruction: boolean;
  matched_patterns: string[];
  handling: string;
}

export interface RetrievedReference {
  filename: string;
  score: number;
  excerpt: string;
}

export interface AnalysisResponse {
  analysis_id: string;
  filename: string;
  status: string;
  risk_score: number | null;
  risk_level: RiskLevel | null;
  approval_required: boolean;
  approval_status: ApprovalStatus;
  findings: Finding[];
  extracted_terms: Partial<ExtractedTerms>;
  agent_statuses: Record<AgentKey, AgentStatusInfo>;
  recommendations: string[];
  drafts: DraftClause[];
  feedback_iterations: number;
  validation_warnings: string[];
  untrusted_text_scan: Partial<UntrustedTextScan>;
  retrieved_references: RetrievedReference[];
}

export interface AnalysisSummary {
  analysis_id: string;
  filename: string;
  status: string;
  risk_score: number | null;
  risk_level: RiskLevel | null;
  approval_required: boolean;
  created_at: string;
}

export interface AgentEvent {
  id: number;
  analysis_id: string;
  agent: TimelineAgentKey | string;
  event_type: string;
  status: string;
  message: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface ReferenceDocument {
  document_id: string;
  filename: string;
  characters: number;
}

export interface ReferenceUploadResponse {
  document_id: string;
  filename: string;
  extracted_characters: number;
  status: string;
}

export interface ApprovalRequest {
  decision: 'approve' | 'reject';
  reviewer: string;
  note?: string;
}

export interface ApprovalResponse {
  analysis_id: string;
  approval_status: ApprovalStatus;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}
