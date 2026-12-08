import type { AgentKey, RobotVisualState } from '../../types/clausex';

export interface RobotMeta {
  key: AgentKey;
  codeName: string;
  title: string;
  role: string;
  specialty: string;
  accentHex: string;
  secondaryHex: string;
  badgeClass: string;
  ringClass: string;
  glowClass: string;
}

export const ROBOT_METAS: Record<AgentKey, RobotMeta> = {
  extractor: {
    key: 'extractor',
    codeName: 'NEXUS-01',
    title: 'Clause & Scope Extractor',
    role: 'Document Understanding',
    specialty: 'Parses deliverables, payment schedules, deadlines, revisions & missing sections',
    accentHex: '#0891B2',
    secondaryHex: '#0EA5E9',
    badgeClass:
      'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35 dark:border-cyan-400/35',
    ringClass: 'border-cyan-500/60 dark:border-cyan-400/50',
    glowClass: 'shadow-glowCyan',
  },
  auditor: {
    key: 'auditor',
    codeName: 'AEGIS-02',
    title: 'Risk & Pricing Auditor',
    role: 'Risk & RAG-lite Assessment',
    specialty: 'Cross-checks terms with reference policies, spots scope traps & triggers re-checks',
    accentHex: '#D97706',
    secondaryHex: '#FB7185',
    badgeClass:
      'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35 dark:border-amber-400/35',
    ringClass: 'border-amber-500/60 dark:border-amber-400/50',
    glowClass: 'shadow-glowAmber',
  },
  drafter: {
    key: 'drafter',
    codeName: 'LEXIS-03',
    title: 'Negotiation & Redline Drafter',
    role: 'Recommendation Drafting',
    specialty: 'Composes balanced alternative clauses & human-review negotiation notes',
    accentHex: '#7C3AED',
    secondaryHex: '#10B981',
    badgeClass:
      'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35 dark:border-violet-400/35',
    ringClass: 'border-violet-500/60 dark:border-violet-400/50',
    glowClass: 'shadow-glowViolet',
  },
};

export const STATE_META: Record<
  RobotVisualState,
  { label: string; dotClass: string; pillClass: string; description: string }
> = {
  waiting: {
    label: 'Waiting',
    dotClass: 'bg-slate-400',
    pillClass:
      'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/40 dark:border-slate-500/30',
    description: 'Standby on deck, ready for document payload',
  },
  working: {
    label: 'Working',
    dotClass: 'bg-cyan-500 dark:bg-cyan-400 animate-ping',
    pillClass:
      'bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 border-cyan-500/45 dark:border-cyan-400/45',
    description: 'Actively processing current workflow stage',
  },
  rechecking: {
    label: 'Feedback Loop',
    dotClass: 'bg-amber-500 dark:bg-amber-400 animate-ping',
    pillClass:
      'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/45 dark:border-amber-400/45',
    description: 'Bounded re-check requested for missing contract context',
  },
  completed: {
    label: 'Completed',
    dotClass: 'bg-emerald-500 dark:bg-emerald-400',
    pillClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 dark:border-emerald-400/40',
    description: 'Stage verified and handed off cleanly',
  },
  needs_review: {
    label: 'Needs Review',
    dotClass: 'bg-amber-500 dark:bg-amber-400 animate-pulse',
    pillClass:
      'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/50 dark:border-amber-400/50',
    description: 'Flagged for explicit human review or approval gate',
  },
  blocked: {
    label: 'Blocked',
    dotClass: 'bg-rose-500 animate-pulse',
    pillClass:
      'bg-rose-500/20 text-rose-700 dark:text-rose-200 border-rose-500/50',
    description: 'Halted by validation, safety guardrail, or error',
  },
};
