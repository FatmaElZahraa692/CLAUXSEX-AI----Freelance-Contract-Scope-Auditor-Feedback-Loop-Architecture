import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Coins,
  FileSearch,
  FileText,
  Layers,
  Repeat,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AnalysisResponse, ExtractedTerms } from '../../types/clausex';

interface ContractViewerProps {
  analysis: AnalysisResponse | null;
  rawContractText: string | null;
}

function renderHighlightedLine(line: string, highlights: string[], injectionRegex: RegExp | null): React.ReactNode {
  if (injectionRegex && injectionRegex.test(line)) {
    return (
      <span className="rounded bg-rose-500/20 px-1 py-0.5 text-rose-800 ring-1 ring-rose-500/45 dark:text-rose-200">
        {line}
      </span>
    );
  }

  for (const snippet of highlights) {
    if (!snippet || snippet.length < 6) continue;
    const idx = line.toLowerCase().indexOf(snippet.toLowerCase());
    if (idx !== -1) {
      const before = line.slice(0, idx);
      const match = line.slice(idx, idx + snippet.length);
      const after = line.slice(idx + snippet.length);
      return (
        <>
          {before}
          <mark className="rounded bg-amber-400/30 px-1 text-amber-950 ring-1 ring-amber-500/50 dark:bg-amber-400/25 dark:text-amber-100">
            {match}
          </mark>
          {after}
        </>
      );
    }
  }
  return line;
}

export const ContractViewer: React.FC<ContractViewerProps> = ({
  analysis,
  rawContractText,
}) => {
  const { t } = usePreferences();
  const terms = analysis?.extracted_terms ?? {};
  const missingSections = terms.missing_sections ?? [];
  const untrusted = analysis?.untrusted_text_scan;

  const clauseCategories: Array<{
    key: keyof ExtractedTerms;
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: 'payment_terms', label: t.viewer.categories.payment_terms, icon: <Coins className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-300" /> },
    { key: 'deadlines', label: t.viewer.categories.deadlines, icon: <CalendarClock className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" /> },
    { key: 'revisions', label: t.viewer.categories.revisions, icon: <Repeat className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" /> },
    { key: 'deliverables', label: t.viewer.categories.deliverables, icon: <Layers className="h-3.5 w-3.5 text-violet-600 dark:text-violet-300" /> },
    { key: 'scope', label: t.viewer.categories.scope, icon: <FileSearch className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" /> },
    { key: 'termination', label: t.viewer.categories.termination, icon: <AlertTriangle className="h-3.5 w-3.5 text-rose-500 dark:text-rose-300" /> },
  ];

  const evidenceSnippets = useMemo(() => {
    return (analysis?.findings ?? [])
      .map((f) => f.evidence)
      .filter((e) => Boolean(e && e.trim().length >= 6));
  }, [analysis]);

  const injectionRegex = useMemo(() => {
    const patterns = untrusted?.matched_patterns ?? [];
    if (patterns.length === 0) return null;
    try {
      return new RegExp(patterns.join('|'), 'i');
    } catch {
      return null;
    }
  }, [untrusted]);

  if (!analysis) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center">
        <FileText className="mx-auto h-9 w-9 text-slate-400 dark:text-slate-500" />
        <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
          {t.viewer.emptyTitle}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
          {t.viewer.emptySubtitle}
        </p>
      </div>
    );
  }

  const lines = rawContractText ? rawContractText.split(/\r?\n/) : null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Raw Untrusted Document Viewer */}
      <section className="glass-panel flex flex-col rounded-2xl p-4 sm:p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {analysis.filename}
              </h3>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              {t.viewer.untrustedSubtitle}
            </p>
          </div>
          {untrusted?.contains_suspicious_instruction ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/45 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-200">
              <ShieldAlert className="h-3.5 w-3.5" />
              {t.viewer.injectionIsolated}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.viewer.safeEvidenceView}
            </span>
          )}
        </div>

        <div
          dir="ltr"
          className="mt-3 max-h-[430px] flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-100 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/75 dark:text-slate-300"
        >
          {lines ? (
            <div className="space-y-1.5">
              {lines.map((line, i) => (
                <div key={i} className="flex gap-3">
                  <span className="w-6 shrink-0 select-none text-right text-[10px] text-slate-400 dark:text-slate-600">
                    {i + 1}
                  </span>
                  <span className="break-words">
                    {line.trim()
                      ? renderHighlightedLine(line, evidenceSnippets, injectionRegex)
                      : '\u00A0'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 py-4 text-center font-sans text-xs text-slate-600 dark:text-slate-400">
              <p>
                {analysis.filename} — {t.viewer.binaryParsed}
              </p>
              <p className="text-[11px] text-slate-500">{t.viewer.binarySub}</p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(terms.monetary_amounts ?? []).map((amt) => (
            <span
              key={amt}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-200"
            >
              <Coins className="h-3 w-3" /> {amt}
            </span>
          ))}
          {(terms.hour_mentions ?? []).map((hr) => (
            <span
              key={hr}
              className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-700 dark:text-cyan-200"
            >
              <Timer className="h-3 w-3" /> {hr}
            </span>
          ))}
        </div>
      </section>

      {/* Structured Extracted Terms */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.viewer.extractedTitle}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
              {t.viewer.extractedSub}
            </p>
          </div>
          {missingSections.length > 0 && (
            <span className="rounded-full border border-amber-500/45 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
              {missingSections.length} {t.viewer.missingBadge}
            </span>
          )}
        </div>

        {missingSections.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
              {t.viewer.missingAlertTitle}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {missingSections.map((sec) => (
                <span
                  key={sec}
                  className="rounded-md border border-amber-500/40 bg-white/80 px-2 py-0.5 font-mono text-[11px] text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                >
                  {sec}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 max-h-[410px] space-y-2.5 overflow-y-auto pe-1">
          {clauseCategories.map((cat) => {
            const values = (terms[cat.key] as string[] | undefined) ?? [];
            const isMissing = missingSections.includes(cat.key);
            return (
              <div
                key={cat.key}
                className={`rounded-xl border p-3 ${
                  isMissing
                    ? 'border-amber-500/40 bg-amber-500/10 dark:bg-amber-500/5'
                    : 'border-slate-200 bg-white/75 dark:border-slate-800 dark:bg-slate-900/55'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {cat.icon}
                    {cat.label}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    {values.length} {t.viewer.itemsUnit}
                  </span>
                </div>
                {values.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {values.map((item, idx) => (
                      <li
                        key={idx}
                        dir="ltr"
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-800 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-300"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1.5 text-[11px] italic text-slate-500">
                    {isMissing ? t.viewer.missingClauseNote : t.viewer.noMatchNote}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
