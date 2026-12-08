import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AgentKey, AnalysisResponse, RobotVisualState } from '../../types/clausex';
import { ROBOT_METAS, STATE_META } from './robotConfigs';

interface AgentStatusPanelProps {
  analysis: AnalysisResponse | null;
  states: Record<AgentKey, RobotVisualState>;
  selectedAgent: AgentKey | null;
  onSelectAgent: (agent: AgentKey) => void;
}

export const AgentStatusPanel: React.FC<AgentStatusPanelProps> = ({
  analysis,
  states,
  selectedAgent,
  onSelectAgent,
}) => {
  const { t } = usePreferences();
  const agents: AgentKey[] = ['extractor', 'auditor', 'drafter'];
  const untrustedFlagged = Boolean(analysis?.untrusted_text_scan?.contains_suspicious_instruction);
  const warningsCount = analysis?.validation_warnings?.length ?? 0;

  return (
    <div className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            {t.statusPanel.title}
          </h3>
        </div>
        {analysis && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              ID: {analysis.analysis_id}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-amber-800 dark:text-amber-200">
              <RefreshCw className="h-3 w-3" />
              {t.statusPanel.loopRetries}: {analysis.feedback_iterations}
            </span>
          </div>
        )}
      </div>

      {/* Three Agent Status Rows */}
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        {agents.map((key) => {
          const meta = ROBOT_METAS[key];
          const visual = states[key];
          const sMeta = STATE_META[visual];
          const backendStatus = analysis?.agent_statuses?.[key];
          const isSelected = selectedAgent === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectAgent(key)}
              className={`flex flex-col justify-between rounded-xl border p-3.5 text-start transition ${
                isSelected
                  ? `${meta.ringClass} bg-white dark:bg-slate-900/95`
                  : 'border-slate-200 bg-white/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold" style={{ color: meta.accentHex }}>
                  {meta.codeName}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${sMeta.pillClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${sMeta.dotClass}`} />
                  {t.robotStates[visual].label}
                </span>
              </div>

              <div className="mt-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.robots[key].title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {backendStatus?.summary ?? t.robotStates[visual].description}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2 text-[11px] text-slate-500 dark:border-slate-800/70">
                <span>{t.statusPanel.backendState}</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {backendStatus?.status ?? 'pending'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Three Safety Guardrails Bar */}
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div
          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${
            untrustedFlagged
              ? 'border-rose-500/45 bg-rose-500/10 text-rose-800 dark:text-rose-200'
              : 'border-slate-200 bg-white/70 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
          }`}
        >
          {untrustedFlagged ? (
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <div>
            <p className="font-semibold">{t.statusPanel.untrustedTitle}</p>
            <p className="text-[11px] opacity-85">
              {analysis
                ? untrustedFlagged
                  ? t.statusPanel.untrustedFlagged
                  : t.statusPanel.untrustedSafe
                : t.statusPanel.untrustedAwaiting}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${
            warningsCount > 0
              ? 'border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              : 'border-slate-200 bg-white/70 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
          }`}
        >
          {warningsCount > 0 ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <div>
            <p className="font-semibold">{t.statusPanel.validationTitle}</p>
            <p className="text-[11px] opacity-85">
              {analysis
                ? warningsCount > 0
                  ? `${warningsCount} ${t.statusPanel.validationWarnings}`
                  : t.statusPanel.validationPassed
                : t.statusPanel.validationAwaiting}
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs ${
            analysis?.approval_required && analysis.approval_status === 'pending'
              ? 'border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              : 'border-slate-200 bg-white/70 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
          }`}
        >
          <ShieldCheck
            className={`h-4 w-4 shrink-0 ${
              analysis?.approval_required
                ? 'text-amber-500 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          />
          <div>
            <p className="font-semibold">{t.statusPanel.approvalTitle}</p>
            <p className="text-[11px] opacity-85">
              {analysis
                ? analysis.approval_required
                  ? `${t.statusPanel.approvalStatusPrefix}: ${analysis.approval_status.toUpperCase()}`
                  : t.statusPanel.approvalBelow
                : t.statusPanel.approvalAwaiting}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
