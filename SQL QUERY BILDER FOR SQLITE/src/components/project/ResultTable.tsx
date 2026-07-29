'use client';

import React from 'react';
import { QueryResult } from '@/types';
import { Table, SearchX, CheckCircle, AlertTriangle, Clock, Layers } from 'lucide-react';

interface ResultTableProps {
  result: QueryResult | null;
  loading: boolean;
  error?: string | null;
}

export const ResultTable: React.FC<ResultTableProps> = ({ result, loading, error }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 mb-4">
          <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
        </div>
        <h3 className="text-sm font-semibold text-white">Analyzing Schema & Generating Safe SQL...</h3>
        <p className="mt-1 text-xs text-slate-400">Groq LLM is crafting SQLite query and verifying safety rules</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-red-400 mb-3" />
        <h3 className="text-sm font-bold text-red-300">Query Execution Error</h3>
        <p className="mt-1 max-w-md text-xs text-slate-400">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
        <Table className="h-10 w-10 text-slate-600 mb-3" />
        <h3 className="text-sm font-semibold text-slate-300">No Query Executed Yet</h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Select a starter prompt above or type a natural language question to see results here.
        </p>
      </div>
    );
  }

  if (result.rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
        <SearchX className="h-10 w-10 text-slate-500 mb-3" />
        <h3 className="text-sm font-semibold text-white">No Results Found</h3>
        <p className="mt-1 text-xs text-slate-400">The query executed successfully but returned 0 rows matching your parameters.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl overflow-hidden">
      {/* Table Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-xs text-slate-300">
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold text-white">Results Preview</span>
          </div>
          <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-400 border border-brand-500/20">
            {result.rowCount} {result.rowCount === 1 ? 'row' : 'rows'}
          </span>
        </div>

        <div className="flex items-center space-x-4 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-1">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            <span>{result.columns.length} columns</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>{result.executionTimeMs}ms</span>
          </div>
        </div>
      </div>

      {/* Scrollable Data Table */}
      <div className="overflow-x-auto max-h-[420px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-mono uppercase tracking-wider text-slate-400 sticky top-0 z-10">
              <th className="px-4 py-2.5 w-12 text-slate-600 font-normal">#</th>
              {result.columns.map((col) => (
                <th key={col} className="px-4 py-2.5 font-semibold text-slate-200 whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
            {result.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-800/40 transition-colors">
                <td className="px-4 py-2.5 text-slate-600 text-[11px] select-none">{rowIdx + 1}</td>
                {result.columns.map((col) => {
                  const val = row[col];
                  const displayVal = val === null ? 'NULL' : typeof val === 'object' ? JSON.stringify(val) : String(val);
                  const isNull = val === null;

                  return (
                    <td
                      key={col}
                      className={`px-4 py-2.5 whitespace-nowrap max-w-xs truncate ${
                        isNull ? 'text-slate-600 italic' : 'text-slate-300'
                      }`}
                      title={displayVal}
                    >
                      {displayVal}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
