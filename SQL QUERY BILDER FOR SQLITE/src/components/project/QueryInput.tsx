'use client';

import React, { useState } from 'react';
import { Send, Sparkles, Command } from 'lucide-react';

interface QueryInputProps {
  onSubmit: (question: string) => void;
  loading: boolean;
  activePrompt?: string;
}

const STARTER_PROMPTS = [
  'Show all customers who placed more than 5 orders',
  'List the top 10 products by revenue',
  'Show monthly sales totals',
  'Which employees handled the most orders',
  'Show customers and their total spending',
];

export const QueryInput: React.FC<QueryInputProps> = ({ onSubmit, loading, activePrompt }) => {
  const [question, setQuestion] = useState(activePrompt || '');

  React.useEffect(() => {
    if (activePrompt) {
      setQuestion(activePrompt);
    }
  }, [activePrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    onSubmit(question.trim());
  };

  const handleSelectStarter = (prompt: string) => {
    setQuestion(prompt);
    onSubmit(prompt);
  };

  return (
    <div className="space-y-3">
      {/* Starter Prompts */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center space-x-1 text-[11px] font-medium text-slate-400">
          <Sparkles className="h-3 w-3 text-brand-400" />
          <span>Starter prompts:</span>
        </span>
        {STARTER_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSelectStarter(prompt)}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 border border-slate-800 hover:border-brand-500/50 hover:bg-slate-850 hover:text-white transition-all disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Question Form */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Ask a question about your database in plain English..."
            disabled={loading}
            className="w-full bg-transparent py-3.5 pl-4 pr-24 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
          />

          <div className="absolute right-2 flex items-center space-x-2">
            <span className="hidden sm:flex items-center space-x-1 rounded-md bg-slate-950 px-2 py-1 text-[10px] font-mono text-slate-500 border border-slate-800">
              <Command className="h-2.5 w-2.5" />
              <span>Enter</span>
            </span>

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="flex items-center space-x-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-brand-500/20 hover:from-brand-500 hover:to-brand-400 disabled:opacity-40 transition-all"
            >
              {loading ? (
                <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Run Query</span>
                  <Send className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
