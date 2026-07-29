'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, XCircle, RefreshCw, Key, ShieldCheck, X, Sparkles } from 'lucide-react';

interface GroqSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GroqSettingsModal: React.FC<GroqSettingsModalProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<{ configured: boolean; activeModel: string; message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [customKey, setCustomKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('llama-3.3-70b-versatile');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      checkGroqStatus();
    }
  }, [isOpen]);

  const checkGroqStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/groq/status');
      const data = await res.json();
      setStatus(data);
      if (data.activeModel) {
        setSelectedModel(data.activeModel);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/groq/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: customKey.trim() || undefined,
          model: selectedModel,
        }),
      });
      const data = await res.json();
      setTestResult({
        success: data.success,
        message: data.message || (data.success ? 'Connection verified!' : 'Connection failed.'),
      });
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Failed to reach Groq endpoint.',
      });
    } finally {
      setTesting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Groq AI Engine Settings</h2>
              <p className="text-[11px] text-slate-400">Ultra-fast Llama-3 & Mixtral inferencing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Status Badge */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Server API Status</span>
            {loading ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-slate-400" />
            ) : status?.configured ? (
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Connected & Active</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400 border border-amber-500/20">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span>Fallback Mode</span>
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Model:</span>
            <span className="font-mono text-brand-300 font-semibold">{status?.activeModel || selectedModel}</span>
          </div>

          {status?.message && (
            <p className="text-[11px] text-slate-400 italic bg-slate-900 p-2 rounded-lg border border-slate-800">
              &quot;{status.message}&quot;
            </p>
          )}
        </div>

        {/* Model Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Select Groq Model</label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-brand-500 focus:outline-none"
          >
            <option value="llama-3.3-70b-versatile">Llama 3.3 70B Versatile (Recommended)</option>
            <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant (Ultra Fast)</option>
            <option value="mixtral-8x7b-32768">Mixtral 8x7B (32k Context)</option>
            <option value="gemma2-9b-it">Gemma 2 9B IT</option>
            <option value="llama-guard-3-8b">Llama Guard 3 8B (Safety Focused)</option>
          </select>
        </div>

        {/* Custom API Key Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
            <span>Custom Groq API Key (Optional)</span>
            <span className="text-[10px] text-slate-500">Overrides server environment key</span>
          </label>
          <div className="relative">
            <input
              type="password"
              placeholder="gsk_..."
              value={customKey}
              onChange={(e) => setCustomKey(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-600 focus:border-brand-500 focus:outline-none"
            />
            <Key className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>
        </div>

        {/* Test Result Message */}
        {testResult && (
          <div
            className={`flex items-start space-x-2 rounded-xl border p-3 text-xs ${
              testResult.success
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
          >
            {testResult.success ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{testResult.success ? 'Groq API Test Passed' : 'Groq API Test Failed'}</p>
              <p className="text-[11px] opacity-90 mt-0.5">{testResult.message}</p>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-end space-x-2 border-t border-slate-800 pt-4">
          <button
            onClick={handleTestKey}
            disabled={testing}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-50 transition-colors"
          >
            {testing ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-brand-400" />
            )}
            <span>Test Connection</span>
          </button>
          <button
            onClick={onClose}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-500 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
