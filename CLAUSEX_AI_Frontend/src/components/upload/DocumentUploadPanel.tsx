import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  DollarSign,
  FileText,
  FileUp,
  Loader2,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { validateUploadFile } from '../../api/client';
import { usePreferences } from '../../context/PreferencesContext';
import type { ReferenceDocument } from '../../types/clausex';

interface DocumentUploadPanelProps {
  references: ReferenceDocument[];
  isAnalyzing: boolean;
  isUploadingRef: boolean;
  onAnalyzeContract: (
    file: File,
    options: { additionalHours: number; additionalAmount: number },
    localPreviewText: string | null
  ) => Promise<void>;
  onUploadReference: (file: File) => Promise<void>;
  onDeleteReference: (documentId: string) => Promise<void>;
  onLoadSampleContract?: (kind: 'good' | 'risky') => Promise<void>;
}

export const DocumentUploadPanel: React.FC<DocumentUploadPanelProps> = ({
  references,
  isAnalyzing,
  isUploadingRef,
  onAnalyzeContract,
  onUploadReference,
  onDeleteReference,
  onLoadSampleContract,
}) => {
  const { t } = usePreferences();
  const [selectedContract, setSelectedContract] = useState<File | null>(null);
  const [localPreviewText, setLocalPreviewText] = useState<string | null>(null);
  const [contractError, setContractError] = useState<string | null>(null);
  const [refError, setRefError] = useState<string | null>(null);
  const [additionalHours, setAdditionalHours] = useState<string>('0');
  const [additionalAmount, setAdditionalAmount] = useState<string>('0');
  const [dragOverContract, setDragOverContract] = useState(false);

  const contractInputRef = useRef<HTMLInputElement | null>(null);
  const refInputRef = useRef<HTMLInputElement | null>(null);

  const parsedHours = Math.max(0, Number(additionalHours) || 0);
  const parsedAmount = Math.max(0, Number(additionalAmount) || 0);
  const crossesApprovalThreshold = parsedHours > 5 || parsedAmount > 500;

  const handleSelectContractFile = async (file: File | null) => {
    setContractError(null);
    if (!file) return;
    const err = validateUploadFile(file);
    if (err) {
      setContractError(err);
      setSelectedContract(null);
      setLocalPreviewText(null);
      return;
    }
    setSelectedContract(file);
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.txt') || lower.endsWith('.md')) {
      try {
        const text = await file.text();
        setLocalPreviewText(text);
      } catch {
        setLocalPreviewText(null);
      }
    } else {
      setLocalPreviewText(null);
    }
  };

  const handleDropContract = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOverContract(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    void handleSelectContractFile(dropped);
  };

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract) {
      setContractError(t.upload.selectFileFirst);
      return;
    }
    setContractError(null);
    await onAnalyzeContract(
      selectedContract,
      { additionalHours: parsedHours, additionalAmount: parsedAmount },
      localPreviewText
    );
  };

  const handleSelectReferenceFile = async (file: File | null) => {
    setRefError(null);
    if (!file) return;
    const err = validateUploadFile(file);
    if (err) {
      setRefError(err);
      return;
    }
    await onUploadReference(file);
    if (refInputRef.current) {
      refInputRef.current.value = '';
    }
  };

  return (
    <aside className="space-y-4">
      {/* Contract / SOW Analysis Upload */}
      <form onSubmit={handleRunAnalysis} className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileUp className="h-4 w-4 text-cyan-600 dark:text-cyan-300" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.upload.title}
            </h2>
          </div>
          <span className="rounded-md bg-slate-200 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            PDF · DOCX · TXT · MD
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverContract(true);
          }}
          onDragLeave={() => setDragOverContract(false)}
          onDrop={handleDropContract}
          onClick={() => contractInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              contractInputRef.current?.click();
            }
          }}
          className={`mt-3 cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition ${
            dragOverContract
              ? 'border-cyan-500 bg-cyan-500/10'
              : selectedContract
              ? 'border-emerald-500/60 bg-emerald-500/10 dark:bg-emerald-500/5'
              : 'border-slate-300 bg-slate-100/70 hover:border-cyan-500/60 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950/50 dark:hover:border-cyan-400/50 dark:hover:bg-slate-900/70'
          }`}
        >
          <input
            ref={contractInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            aria-label="Upload contract document"
            className="hidden"
            onChange={(e) => void handleSelectContractFile(e.target.files?.[0] ?? null)}
          />
          <UploadCloud
            className={`mx-auto h-7 w-7 ${
              selectedContract ? 'text-emerald-500 dark:text-emerald-400' : 'text-cyan-600 dark:text-cyan-400'
            }`}
          />
          {selectedContract ? (
            <div className="mt-2">
              <p className="truncate text-xs font-semibold text-emerald-700 dark:text-emerald-200">
                {selectedContract.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                {(selectedContract.size / 1024).toFixed(1)} KB · {t.upload.replaceHint}
              </p>
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                {t.upload.dropPrompt}
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.upload.dropHint}
              </p>
            </div>
          )}
        </div>

        {/* Declared Scope Change Threshold Inputs */}
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-950/50">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.upload.scopeTitle}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                {t.upload.additionalHours}
              </span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={additionalHours}
                onChange={(e) => setAdditionalHours(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-400"
              />
            </label>
            <label className="block">
              <span className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                <DollarSign className="h-3 w-3" /> {t.upload.additionalUsd}
              </span>
              <input
                type="number"
                min="0"
                step="25"
                value={additionalAmount}
                onChange={(e) => setAdditionalAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-400"
              />
            </label>
          </div>
          {crossesApprovalThreshold && (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              {t.upload.thresholdWarning}
            </p>
          )}
        </div>

        {contractError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{contractError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isAnalyzing || !selectedContract}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-glowCyan transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.upload.runningAudit}
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {t.upload.runAudit}
            </>
          )}
        </button>

        {onLoadSampleContract && (
          <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              {t.upload.quickDemoLabel}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void onLoadSampleContract('good')}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-500/20 disabled:opacity-40 dark:border-emerald-500/35 dark:text-emerald-200"
              >
                {t.upload.testGood}
              </button>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void onLoadSampleContract('risky')}
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 transition hover:bg-rose-500/20 disabled:opacity-40 dark:border-rose-500/35 dark:text-rose-200"
              >
                {t.upload.testRisky}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Reference Knowledge Base (RAG-lite) */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {t.upload.kbTitle}
            </h2>
          </div>
          <button
            type="button"
            disabled={isUploadingRef}
            onClick={() => refInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-800 transition hover:bg-amber-500/20 disabled:opacity-40 dark:border-amber-400/35 dark:text-amber-200"
          >
            {isUploadingRef ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Plus className="h-3 w-3" />
            )}
            {t.upload.addPolicy}
          </button>
          <input
            ref={refInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md"
            aria-label="Upload reference policy"
            className="hidden"
            onChange={(e) => void handleSelectReferenceFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">{t.upload.kbHint}</p>

        {refError && (
          <div
            role="alert"
            className="mt-2 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-2 text-[11px] text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{refError}</span>
          </div>
        )}

        <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pe-1">
          {references.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-100/70 p-3 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/40">
              {t.upload.kbEmpty}
            </div>
          ) : (
            references.map((doc) => (
              <div
                key={doc.document_id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/75 px-3 py-2 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                      {doc.filename}
                    </p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {doc.characters.toLocaleString()} {t.upload.charsIndexed}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteReference(doc.document_id)}
                  aria-label={`Delete reference ${doc.filename}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};
