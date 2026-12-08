import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AnalysisResponse, ApprovalRequest, RiskLevel } from '../../types/clausex';

interface RiskDashboardProps {
  analysis: AnalysisResponse | null;
  onSubmitApproval: (analysisId: string, payload: ApprovalRequest) => Promise<void>;
  isSubmittingApproval: boolean;
}

const SEVERITY_BADGE: Record<RiskLevel, string> = {
  high: 'border-rose-500/45 bg-rose-500/15 text-rose-700 dark:text-rose-200',
  medium: 'border-amber-500/45 bg-amber-500/15 text-amber-800 dark:text-amber-200',
  low: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200',
};

export const RiskDashboard: React.FC<RiskDashboardProps> = ({
  analysis,
  onSubmitApproval,
  isSubmittingApproval,
}) => {
  const { t } = usePreferences();
  const [reviewer, setReviewer] = useState('Project Owner');
  const [note, setNote] = useState('');
  const [approvalError, setApprovalError] = useState<string | null>(null);

  if (!analysis) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <AlertOctagon className="mx-auto h-9 w-9 text-slate-400 dark:text-slate-500" />
        <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
          {t.risk.emptyTitle}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
          {t.risk.emptySubtitle}
        </p>
      </div>
    );
  }

  const score = Math.round(analysis.risk_score ?? 0);
  const level = analysis.risk_level ?? 'low';
  const gaugeColor =
    level === 'high' ? '#FB7185' : level === 'medium' ? '#F59E0B' : '#10B981';

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const counts = {
    high: analysis.findings.filter((f) => f.severity === 'high').length,
    medium: analysis.findings.filter((f) => f.severity === 'medium').length,
    low: analysis.findings.filter((f) => f.severity === 'low').length,
  };

  const levelLabel = level === 'high' ? t.risk.high : level === 'medium' ? t.risk.medium : t.risk.low;

  const handleDecision = async (decision: 'approve' | 'reject') => {
    setApprovalError(null);
    const trimmedReviewer = reviewer.trim();
    if (!trimmedReviewer) {
      setApprovalError(t.risk.reviewerRequired);
      return;
    }
    try {
      await onSubmitApproval(analysis.analysis_id, {
        decision,
        reviewer: trimmedReviewer,
        note: note.trim() || undefined,
      });
    } catch (err) {
      setApprovalError(err instanceof Error ? err.message : 'Approval submission failed.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Radial Risk Gauge */}
        <section className="glass-panel flex flex-col items-center justify-center rounded-2xl p-5 lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.risk.gaugeTitle}
          </p>
          <div className="relative mt-3 flex h-36 w-36 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.25)"
                strokeWidth="10"
              />
              <motion.circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke={gaugeColor}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute text-center">
              <span className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                {score}
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                / 100
              </span>
            </div>
          </div>

          <span
            className={`mt-2 rounded-full border px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${SEVERITY_BADGE[level]}`}
          >
            {levelLabel} {t.risk.riskSuffix}
          </span>

          <div className="mt-4 grid w-full grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 py-1.5">
              <span className="block font-mono text-sm font-bold text-rose-600 dark:text-rose-300">
                {counts.high}
              </span>
              <span className="text-[10px] text-rose-700 dark:text-rose-200/80">{t.risk.high}</span>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 py-1.5">
              <span className="block font-mono text-sm font-bold text-amber-700 dark:text-amber-300">
                {counts.medium}
              </span>
              <span className="text-[10px] text-amber-800 dark:text-amber-200/80">
                {t.risk.medium}
              </span>
            </div>
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 py-1.5">
              <span className="block font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {counts.low}
              </span>
              <span className="text-[10px] text-emerald-800 dark:text-emerald-200/80">
                {t.risk.low}
              </span>
            </div>
          </div>
        </section>

        {/* Human Approval Gate & Guardrail Summary */}
        <section className="glass-panel flex flex-col justify-between rounded-2xl p-5 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {t.risk.guardrailsTitle}
                </h3>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                  analysis.approval_status === 'approved'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : analysis.approval_status === 'rejected'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    : analysis.approval_required
                    ? 'border-amber-500/45 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    : 'border-slate-300 bg-slate-200 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {analysis.approval_status.replace('_', ' ')}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {analysis.untrusted_text_scan?.contains_suspicious_instruction && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
                  <div>
                    <p className="font-semibold">{t.risk.injectionTitle}</p>
                    <p className="mt-0.5 text-[11px] opacity-90">
                      {analysis.untrusted_text_scan.handling}
                    </p>
                  </div>
                </div>
              )}

              {analysis.validation_warnings.map((w, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{w}</span>
                </div>
              ))}

              {!analysis.untrusted_text_scan?.contains_suspicious_instruction &&
                analysis.validation_warnings.length === 0 && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    {t.risk.allChecksPassed}
                  </div>
                )}
            </div>
          </div>

          {/* Interactive Approval Form */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-100/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
            {!analysis.approval_required ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.risk.withinThresholds}
              </p>
            ) : analysis.approval_status !== 'pending' ? (
              <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {t.risk.decisionRecordedPrefix}{' '}
                  <strong className="uppercase">{analysis.approval_status}</strong>.{' '}
                  {t.risk.noAutoExecute}
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                  {t.risk.approvalRequiredTitle}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={reviewer}
                    onChange={(e) => setReviewer(e.target.value)}
                    placeholder={t.risk.reviewerPlaceholder}
                    aria-label="Reviewer name"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-400"
                  />
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.risk.notePlaceholder}
                    aria-label="Approval decision note"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-400"
                  />
                </div>
                {approvalError && (
                  <p className="text-xs text-rose-600 dark:text-rose-300" role="alert">
                    {approvalError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isSubmittingApproval}
                    onClick={() => void handleDecision('approve')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-45"
                  >
                    {isSubmittingApproval ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ThumbsUp className="h-3.5 w-3.5" />
                    )}
                    {t.risk.approveBtn}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmittingApproval}
                    onClick={() => void handleDecision('reject')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/25 disabled:opacity-45 dark:text-rose-200"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    {t.risk.rejectBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Findings List + RAG-lite Retrieved Reference Evidence */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="glass-panel rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            {t.risk.findingsTitle} ({analysis.findings.length})
          </h3>
          {analysis.findings.length === 0 ? (
            <div className="mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-200">
              {t.risk.noFindings}
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {analysis.findings.map((finding, idx) => (
                <div
                  key={`${finding.type}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {finding.title}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        SEVERITY_BADGE[finding.severity]
                      }`}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <p
                    dir="ltr"
                    className="mt-2 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-left font-mono text-[11px] text-slate-700 dark:border-slate-800/80 dark:bg-slate-950/70 dark:text-slate-300"
                  >
                    {t.risk.evidencePrefix}: {finding.evidence}
                  </p>
                  <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                    {finding.recommendation}
                  </p>
                  {finding.source_references.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] text-slate-500">{t.risk.sourcesPrefix}:</span>
                      {finding.source_references.map((src) => (
                        <span
                          key={src}
                          className="rounded border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 dark:text-amber-200"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.risk.ragTitle}
            </h3>
          </div>
          {analysis.retrieved_references.length === 0 ? (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">{t.risk.noRag}</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {analysis.retrieved_references.map((ref, idx) => (
                <div
                  key={`${ref.filename}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-xs font-semibold text-amber-700 dark:text-amber-200">
                      {ref.filename}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      sim: {(ref.score * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-cyan-400"
                      style={{ width: `${Math.min(100, Math.max(8, ref.score * 100))}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {ref.excerpt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
