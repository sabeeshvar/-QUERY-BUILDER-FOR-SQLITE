'use client';

import React, { useState } from 'react';
import { TableSchema, SchemaSummary } from '@/types';
import { Table, ChevronRight, ChevronDown, Key, Link as LinkIcon, Hash, Search, Info } from 'lucide-react';

interface SchemaExplorerProps {
  schemaSummary: SchemaSummary | null;
  onSelectPrompt?: (promptText: string) => void;
}

export const SchemaExplorer: React.FC<SchemaExplorerProps> = ({ schemaSummary, onSelectPrompt }) => {
  const [openTables, setOpenTables] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');

  if (!schemaSummary || !schemaSummary.tables || schemaSummary.tables.length === 0) {
    return (
      <div className="p-4 text-center text-xs text-slate-500">
        <Info className="mx-auto mb-2 h-5 w-5 text-slate-600" />
        No schema tables available.
      </div>
    );
  }

  const toggleTable = (tableName: string) => {
    setOpenTables(prev => ({ ...prev, [tableName]: !prev[tableName] }));
  };

  const filteredTables = schemaSummary.tables.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.columns.some(c => c.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-slate-950/70 border-r border-slate-800/80">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Table className="h-4 w-4 text-brand-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">Schema Explorer</h2>
          </div>
          <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-400 border border-slate-800">
            {schemaSummary.tables.length} {schemaSummary.tables.length === 1 ? 'Table' : 'Tables'}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tables or columns..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Tables Tree */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredTables.map((table) => {
          const isOpen = openTables[table.name] ?? true;
          const hasFks = table.foreignKeys && table.foreignKeys.length > 0;

          return (
            <div key={table.name} className="rounded-xl border border-slate-800/70 bg-slate-900/40 overflow-hidden">
              <button
                onClick={() => toggleTable(table.name)}
                className="flex w-full items-center justify-between p-2.5 text-left hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <Table className="h-3.5 w-3.5 text-brand-400" />
                  <span className="font-mono text-xs font-semibold text-slate-200">{table.name}</span>
                </div>
                {table.rowCount !== undefined && (
                  <span className="text-[10px] font-mono text-slate-500">{table.rowCount} rows</span>
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-800/50 bg-slate-950/60 p-2 space-y-1">
                  {/* Columns */}
                  {table.columns.map((col) => (
                    <div
                      key={col.name}
                      onClick={() => onSelectPrompt?.(`Show sample records from ${table.name} including ${col.name}`)}
                      className="group flex items-center justify-between rounded-lg px-2 py-1 text-xs hover:bg-slate-900/80 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        {col.isPrimaryKey ? (
                          <span title="Primary Key">
                            <Key className="h-3 w-3 text-amber-400 shrink-0" />
                          </span>
                        ) : (
                          <Hash className="h-3 w-3 text-slate-500 shrink-0" />
                        )}
                        <span className="font-mono text-[11px] text-slate-300 group-hover:text-brand-300">
                          {col.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 uppercase">{col.type}</span>
                    </div>
                  ))}

                  {/* Foreign key relationships & join hints */}
                  {hasFks && (
                    <div className="mt-2 pt-2 border-t border-slate-800/40">
                      <div className="mb-1 flex items-center space-x-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        <LinkIcon className="h-3 w-3 text-brand-400" />
                        <span>Join Hints</span>
                      </div>
                      {table.foreignKeys.map((fk, idx) => (
                        <div
                          key={idx}
                          onClick={() => onSelectPrompt?.(`Join ${table.name} with ${fk.table} on ${fk.from} = ${fk.to}`)}
                          className="rounded-md bg-brand-500/5 border border-brand-500/10 p-1.5 text-[10px] font-mono text-brand-300 hover:bg-brand-500/10 cursor-pointer transition-colors"
                        >
                          {table.name}.{fk.from} → {fk.table}.{fk.to}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
