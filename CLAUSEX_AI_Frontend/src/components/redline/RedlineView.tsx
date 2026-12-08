import React, { useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  FileDiff,
  Scale,
  Sparkles,
  Square,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AnalysisResponse } from '../../types/clausex';

interface RedlineViewProps {
  analysis: AnalysisResponse | null;
}

export const RedlineView: React.FC<RedlineViewProps> = ({ analysis }) => {
  const { t } = usePreferences();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [reviewedMap, setReviewedMap] = useState<Record<string, boolean>>({});

  if (!analysis) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <FileDiff className="mx-auto h-9 w-9 text-slate-400 dark:text-slate-500" />
        <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
          {t.redline.emptyTitle}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
          {t.redline.emptySubtitle}
        </p>
      </div>
    );
  }

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const toggleReviewed = (key: string) => {
    setReviewedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="space-y-4">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border-violet-500/30 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 ring-1 ring-violet-500/35 dark:text-violet-300 dark:ring-violet-400/35">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.redline.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">{t.redline.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <Scale className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" />
          {analysis.drafts.length} {t.redline.draftsCount}
        </span>
      </div>

      {analysis.drafts.length === 0 ? (
        <div className="glass-panel rounded-2xl border-emerald-500/35 p-6 text-center text-xs text-emerald-700 dark:text-emerald-200">
          {t.redline.noRedlines}
        </div>
      ) : (
        <div className="space-y-3">
          {analysis.drafts.map((draft, idx) => {
            const matchingFinding = analysis.findings.find(
              (f) => f.type === draft.finding_type
            );
            const itemKey = `${analysis.analysis_id}-${draft.finding_type}-${idx}`;
            const isReviewed = Boolean(reviewedMap[itemKey]);

            return (
              <div
                key={itemKey}
                className={`glass-panel rounded-2xl p-4 sm:p-5 transition ${
                  isReviewed ? 'border-emerald-500/50' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-violet-500/35 bg-violet-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-800 dark:border-violet-400/35 dark:text-violet-200">
                      {draft.finding_type}
                    </span>
                    {matchingFinding && (
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {matchingFinding.title}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReviewed(itemKey)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        isReviewed
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500'
                      }`}
                    >
                      {isReviewed ? (
                        <CheckSquare className="h-3.5 w-3.5" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                      {isReviewed ? t.redline.markedBtn : t.redline.markBtn}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopy(draft.suggested_clause, idx)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-800 transition hover:bg-cyan-500/20 dark:border-cyan-400/35 dark:text-cyan-200"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" />
                          {t.redline.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t.redline.copyClause}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Diff Side-by-Side */}
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3.5 dark:bg-rose-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      {t.redline.flaggedHeading}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-2 text-left font-mono text-xs leading-relaxed text-rose-900 dark:text-rose-100/90"
                    >
                      {matchingFinding?.evidence ?? t.redline.missingFallback}
                    </p>
                    {matchingFinding?.recommendation && (
                      <p className="mt-2 border-t border-rose-500/20 pt-2 text-[11px] text-slate-700 dark:text-slate-300">
                        {t.redline.negotiationNote}: {matchingFinding.recommendation}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-3.5 dark:bg-emerald-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      {t.redline.suggestedHeading}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-2 text-left text-xs leading-relaxed text-emerald-950 dark:text-emerald-50"
                    >
                      {draft.suggested_clause}
                    </p>
                    <p className="mt-2 border-t border-emerald-500/20 pt-2 text-[11px] italic text-slate-600 dark:text-slate-400">
                      {draft.disclaimer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
