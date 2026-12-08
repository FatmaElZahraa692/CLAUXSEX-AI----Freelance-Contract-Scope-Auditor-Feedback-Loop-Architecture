import React, { useMemo } from 'react';
import {
  BarChart3,
  Download,
  ExternalLink,
  FileSpreadsheet,
  History,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AnalysisResponse, AnalysisSummary } from '../../types/clausex';

interface ReportsAnalyticsViewProps {
  currentAnalysis: AnalysisResponse | null;
  history: AnalysisSummary[];
  onSelectAnalysis: (analysisId: string) => Promise<void>;
}

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function buildMarkdownReport(analysis: AnalysisResponse): string {
  const lines = [
    `# CLAUSEX AI — Contract Audit Report`,
    ``,
    `- **Analysis ID**: ${analysis.analysis_id}`,
    `- **Document**: ${analysis.filename}`,
    `- **Status**: ${analysis.status}`,
    `- **Risk Score**: ${analysis.risk_score ?? 'N/A'} / 100 (${analysis.risk_level ?? 'unknown'})`,
    `- **Feedback Loop Iterations**: ${analysis.feedback_iterations}`,
    `- **Human Approval Required**: ${analysis.approval_required ? 'Yes' : 'No'} (${analysis.approval_status})`,
    ``,
    `> **Disclaimer**: CLAUSEX AI is an assistance and issue-spotting tool, not formal legal advice.`,
    ``,
    `## Findings (${analysis.findings.length})`,
  ];

  if (analysis.findings.length === 0) {
    lines.push('No contractual risks flagged.');
  } else {
    analysis.findings.forEach((f, idx) => {
      lines.push(
        `### ${idx + 1}. ${f.title} [${f.severity.toUpperCase()}]`,
        `- **Evidence**: ${f.evidence}`,
        `- **Recommendation**: ${f.recommendation}`,
        ...(f.source_references.length
          ? [`- **Source References**: ${f.source_references.join(', ')}`]
          : []),
        ``
      );
    });
  }

  lines.push(`## Suggested Redline Clauses (${analysis.drafts.length})`);
  analysis.drafts.forEach((d, idx) => {
    lines.push(
      `### ${idx + 1}. ${d.finding_type}`,
      `${d.suggested_clause}`,
      `*${d.disclaimer}*`,
      ``
    );
  });

  return lines.join('\n');
}

export const ReportsAnalyticsView: React.FC<ReportsAnalyticsViewProps> = ({
  currentAnalysis,
  history,
  onSelectAnalysis,
}) => {
  const { t } = usePreferences();

  const stats = useMemo(() => {
    const total = history.length;
    const scored = history.filter((h) => typeof h.risk_score === 'number');
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((acc, h) => acc + (h.risk_score ?? 0), 0) / scored.length
          )
        : 0;
    const highCount = history.filter((h) => h.risk_level === 'high').length;
    const approvalCount = history.filter((h) => h.approval_required).length;
    return { total, avgScore, highCount, approvalCount };
  }, [history]);

  const findingBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of currentAnalysis?.findings ?? []) {
      map.set(f.type, (map.get(f.type) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [currentAnalysis]);

  return (
    <div className="space-y-4">
      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.reports.totalAudits}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.total}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.reports.avgScore}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-cyan-600 dark:text-cyan-300">
            {stats.avgScore}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.reports.highRisk}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-600 dark:text-rose-300">
            {stats.highCount}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.reports.approvalGates}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-600 dark:text-amber-300">
            {stats.approvalCount}
          </p>
        </div>
      </div>

      {/* Export Current Audit Report + Findings Analytics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="glass-panel rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.reports.exportTitle}
            </h3>
          </div>
          {currentAnalysis ? (
            <div className="mt-3 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-100/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {currentAnalysis.filename}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  {currentAnalysis.analysis_id} · {currentAnalysis.risk_score ?? 0}/100 (
                  {currentAnalysis.risk_level}) · {currentAnalysis.findings.length}
                </p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(
                      `${currentAnalysis.analysis_id}-report.md`,
                      buildMarkdownReport(currentAnalysis),
                      'text/markdown'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-800 transition hover:bg-cyan-500/25 dark:border-cyan-400/40 dark:text-cyan-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.reports.downloadMd}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(
                      `${currentAnalysis.analysis_id}-report.json`,
                      JSON.stringify(currentAnalysis, null, 2),
                      'application/json'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.reports.exportJson}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-800 transition hover:bg-violet-500/25 dark:border-violet-400/40 dark:text-violet-200"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {t.reports.printReport}
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
              {t.reports.selectToExport}
            </p>
          )}
        </section>

        <section className="glass-panel rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.reports.distributionTitle}
            </h3>
          </div>
          {findingBreakdown.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              {findingBreakdown.map(([kind, count]) => (
                <div key={kind}>
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-slate-700 dark:text-slate-300">{kind}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">{count}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-400"
                      style={{ width: `${Math.min(100, count * 35)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
              {t.reports.noChartData}
            </p>
          )}
        </section>
      </div>

      {/* Audit History Table */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.reports.historyTitle}
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {t.reports.historyHint}
          </span>
        </div>

        {history.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {t.reports.noHistory}
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pe-3 text-start">{t.reports.colId}</th>
                  <th className="py-2 pe-3 text-start">{t.reports.colDoc}</th>
                  <th className="py-2 pe-3 text-start">{t.reports.colRisk}</th>
                  <th className="py-2 pe-3 text-start">{t.reports.colApproval}</th>
                  <th className="py-2 pe-3 text-start">{t.reports.colTime}</th>
                  <th className="py-2 text-end">{t.reports.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                {history.map((item) => {
                  const isCurrent = currentAnalysis?.analysis_id === item.analysis_id;
                  return (
                    <tr
                      key={item.analysis_id}
                      className={
                        isCurrent
                          ? 'bg-cyan-500/10 dark:bg-cyan-500/5'
                          : 'hover:bg-slate-100/70 dark:hover:bg-slate-900/50'
                      }
                    >
                      <td className="py-2.5 pe-3 font-mono text-slate-700 dark:text-slate-300">
                        {item.analysis_id}
                      </td>
                      <td className="py-2.5 pe-3 font-medium text-slate-900 dark:text-white">
                        {item.filename}
                      </td>
                      <td className="py-2.5 pe-3">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            item.risk_level === 'high'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : item.risk_level === 'medium'
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {item.risk_score ?? '-'} · {item.risk_level ?? 'n/a'}
                        </span>
                      </td>
                      <td className="py-2.5 pe-3">
                        {item.approval_required ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                            <ShieldCheck className="h-3.5 w-3.5" /> {t.reports.required}
                          </span>
                        ) : (
                          <span className="text-slate-500">{t.reports.notRequired}</span>
                        )}
                      </td>
                      <td className="py-2.5 pe-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {new Date(item.created_at).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-end">
                        <button
                          type="button"
                          onClick={() => void onSelectAnalysis(item.analysis_id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] text-cyan-700 hover:border-cyan-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-200 dark:hover:border-cyan-400/50"
                        >
                          {t.reports.inspect} <ExternalLink className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
