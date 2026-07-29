'use client';

import React, { useState } from 'react';
import { QueryLogRecord } from '@/types';
import { Code, BookOpen, ShieldCheck, Cpu, Copy, Check, AlertCircle, AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react';

interface TabsPanelProps {
  queryLog: QueryLogRecord | null;
}

export const TabsPanel: React.FC<TabsPanelProps> = ({ queryLog }) => {
  const [activeTab, setActiveTab] = useState<'sql' | 'explanation' | 'safety' | 'plan'>('sql');
  const [copied, setCopied] = useState(false);

  const handleCopySql = () => {
    if (!queryLog?.generatedSql) return;
    navigator.clipboard.writeText(queryLog.generatedSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs = [
    { id: 'sql', label: 'SQL', icon: Code },
    { id: 'explanation', label: 'Explanation', icon: BookOpen },
    { id: 'safety', label: 'Safety', icon: ShieldCheck },
    { id: 'plan', label: 'Query Plan', icon: Cpu },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-slate-950/70 border-l border-slate-800/80">
      {/* Navigation Tabs Header */}
      <div className="flex border-b border-slate-800 bg-slate-950 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-1 items-center justify-center space-x-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              activeTab === id
                ? 'bg-slate-900 text-brand-400 border border-slate-800 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Content Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {!queryLog ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-xs text-slate-500">
            <Info className="h-8 w-8 text-slate-600 mb-2" />
            <p>Execute a query to inspect generated SQL, plain-English breakdown, safety audit, and SQLite execution plan.</p>
          </div>
        ) : (
          <>
            {/* TAB 1: SQL */}
            {activeTab === 'sql' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Generated SQLite Query</span>
                  <button
                    onClick={handleCopySql}
                    disabled={!queryLog.generatedSql}
                    className="flex items-center space-x-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-slate-400" />
                        <span>Copy SQL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-brand-300 shadow-inner overflow-x-auto">
                  <pre className="whitespace-pre-wrap break-words">{queryLog.generatedSql || '-- No SQL generated'}</pre>
                </div>

                {queryLog.confidence && (
                  <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <span className="text-xs text-slate-400">AI Confidence Score</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        queryLog.confidence === 'high'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : queryLog.confidence === 'medium'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {queryLog.confidence} Confidence
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: EXPLANATION */}
            {activeTab === 'explanation' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Plain-English Breakdown</h3>
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300 leading-relaxed">
                    {queryLog.explanation || 'No explanation available.'}
                  </div>
                </div>

                {/* Structured Breakdown Cards */}
                <div className="space-y-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                    <span className="text-[10px] font-bold text-brand-400 uppercase">Target Question</span>
                    <p className="mt-1 text-xs font-medium text-white">{queryLog.userQuestion}</p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                    <span className="text-[10px] font-bold text-brand-400 uppercase">Tables Involved</span>
                    <p className="mt-1 text-xs font-mono text-slate-300">
                      {queryLog.generatedSql?.match(/FROM\s+"?([a-zA-Z0-9_]+)"?/i)?.[1] || 'Extracted from schema'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SAFETY */}
            {activeTab === 'safety' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Security Audit Report</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                      queryLog.safetyReport?.isSafe
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}
                  >
                    {queryLog.safetyReport?.isSafe ? 'PASSED ALL CHECKS' : 'BLOCKED'}
                  </span>
                </div>

                {/* Audit Checklist */}
                <div className="space-y-2">
                  {queryLog.safetyReport?.checks.map((check) => (
                    <div
                      key={check.id}
                      className={`flex items-start justify-between rounded-xl border p-3 ${
                        check.passed
                          ? 'border-slate-800 bg-slate-900/60'
                          : 'border-red-500/20 bg-red-500/10'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-white">{check.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{check.description}</p>
                      </div>
                      {check.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                      )}
                    </div>
                  ))}
                </div>

                {queryLog.safetyReport?.violations && queryLog.safetyReport.violations.length > 0 && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                    <span className="text-xs font-bold text-red-400">Detected Violations:</span>
                    <ul className="mt-1 list-disc list-inside text-xs text-red-300 space-y-1">
                      {queryLog.safetyReport.violations.map((v, idx) => (
                        <li key={idx}>{v}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: QUERY PLAN */}
            {activeTab === 'plan' && (
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">EXPLAIN QUERY PLAN Output</h3>

                {/* Performance Hints */}
                {queryLog.queryPlan?.hints && queryLog.queryPlan.hints.length > 0 && (
                  <div className="space-y-2">
                    {queryLog.queryPlan.hints.map((hint, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3 ${
                          hint.type === 'warning'
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : hint.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-slate-800 bg-slate-900 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          {hint.type === 'warning' ? (
                            <AlertTriangle className="h-4 w-4 text-amber-400" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          )}
                          <span className="text-xs font-bold">{hint.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-normal">{hint.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Plan Rows */}
                {queryLog.queryPlan?.rows && queryLog.queryPlan.rows.length > 0 ? (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3 space-y-2 font-mono text-xs">
                    {queryLog.queryPlan.rows.map((r, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-slate-300 border-b border-slate-900 pb-1.5 last:border-0">
                        <span className="text-slate-600 text-[10px]">[{r.selectid}]</span>
                        <span className="text-brand-300">{r.detail}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No query plan details returned.</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
