import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Filter,
  Info,
  MessageSquareCode,
  RefreshCw,
  Shield,
  Sparkles,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AgentEvent, AgentKey } from '../../types/clausex';
import { ROBOT_METAS } from '../agents/robotConfigs';

interface AgentTimelineProps {
  events: AgentEvent[];
  selectedAgent: AgentKey | null;
  loading?: boolean;
}

const AGENT_BADGE_CLASSES: Record<string, string> = {
  extractor: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200',
  auditor: 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200',
  drafter: 'border-violet-500/40 bg-violet-500/15 text-violet-800 dark:text-violet-200',
  orchestrator: 'border-sky-500/40 bg-sky-500/15 text-sky-800 dark:text-sky-200',
  guardrails: 'border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-200',
  rag_lite: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
  human_approval: 'border-teal-500/40 bg-teal-500/15 text-teal-800 dark:text-teal-200',
};

export const AgentTimeline: React.FC<AgentTimelineProps> = ({
  events,
  selectedAgent,
  loading = false,
}) => {
  const { t } = usePreferences();
  const [filterMode, setFilterMode] = useState<'all' | 'selected' | 'handoffs' | 'guardrails'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (filterMode === 'selected' && selectedAgent) {
        return ev.agent === selectedAgent || ev.event_type === 'feedback_request';
      }
      if (filterMode === 'handoffs') {
        return (
          ev.agent === 'orchestrator' ||
          ev.event_type === 'feedback_request' ||
          ev.event_type === 'agent_completed' ||
          ev.event_type === 'audit_iteration'
        );
      }
      if (filterMode === 'guardrails') {
        return ev.agent === 'guardrails' || ev.agent === 'human_approval';
      }
      return true;
    });
  }, [events, filterMode, selectedAgent]);

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.timeline.title}
            </h3>
            <span className="rounded-full bg-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {filteredEvents.length} {t.timeline.eventsUnit}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
            <Info className="h-3 w-3 text-slate-400 dark:text-slate-500" />
            {t.timeline.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mx-1 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          {(
            [
              { id: 'all', label: t.timeline.filterAll },
              {
                id: 'selected',
                label: selectedAgent ? ROBOT_METAS[selectedAgent].codeName : t.timeline.filterSelected,
              },
              { id: 'handoffs', label: t.timeline.filterHandoffs },
              { id: 'guardrails', label: t.timeline.filterGuardrails },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={tab.id === 'selected' && !selectedAgent}
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                filterMode === tab.id
                  ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-800 dark:border-cyan-400/45 dark:text-cyan-200'
                  : 'border-slate-200 bg-white/70 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:text-slate-200 disabled:opacity-40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pe-1">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-600 dark:text-slate-400">
            <RefreshCw className="h-4 w-4 animate-spin text-cyan-500 dark:text-cyan-400" />
            {t.timeline.loading}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-8 text-center dark:border-slate-800 dark:bg-slate-950/40">
            <Sparkles className="mx-auto h-5 w-5 text-slate-400 dark:text-slate-500" />
            <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.timeline.emptyTitle}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{t.timeline.emptySubtitle}</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredEvents.map((ev, idx) => {
              const label = t.timeline.agentLabels[ev.agent] ?? ev.agent;
              const badgeClass =
                AGENT_BADGE_CLASSES[ev.agent] ??
                'border-slate-400 bg-slate-200 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';
              const isFeedback = ev.event_type === 'feedback_request';
              const isWarning = ev.status === 'warning' || ev.status === 'approval_required';
              const isExpanded = expandedId === ev.id;

              return (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.25) }}
                  className={`rounded-xl border p-3 transition ${
                    isFeedback
                      ? 'border-amber-500/45 bg-amber-500/10 dark:bg-amber-500/5'
                      : isWarning
                      ? 'border-rose-500/35 bg-rose-500/10 dark:bg-rose-500/5'
                      : 'border-slate-200 bg-white/75 hover:border-slate-300 dark:border-slate-800/90 dark:bg-slate-900/55 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${badgeClass}`}
                      >
                        {isFeedback && <RefreshCw className="h-3 w-3" />}
                        {ev.agent === 'guardrails' && <Shield className="h-3 w-3" />}
                        {label}
                      </span>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800/90 dark:text-slate-400">
                        {ev.event_type}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          ev.status === 'completed' || ev.status === 'passed' || ev.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : ev.status === 'warning' || ev.status === 'rechecking' || ev.status === 'approval_required'
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span className="font-mono">
                        {new Date(ev.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    {ev.message}
                  </p>

                  {ev.details && Object.keys(ev.details).length > 0 && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-700 hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                        {t.timeline.structuredDetails}
                      </button>
                      {isExpanded && (
                        <pre
                          dir="ltr"
                          className="mt-1.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-[11px] text-slate-200 dark:border-slate-800 dark:bg-slate-950/90 dark:text-slate-300"
                        >
                          {JSON.stringify(ev.details, null, 2)}
                        </pre>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
};
