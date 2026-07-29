'use client';

import React, { useState, useRef } from 'react';
import { Upload, X, FileCheck, AlertCircle, Database, Sparkles, Check } from 'lucide-react';
import { Project } from '@/types';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (project: Project) => void;
  userId: string;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  onProjectCreated,
  userId,
}) => {
  const [name, setName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['db', 'sqlite', 'sqlite3'].includes(ext || '')) {
      setError('Unsupported file type. Please select a .db, .sqlite, or .sqlite3 file.');
      setFile(null);
      return;
    }

    setError(null);
    setFile(selectedFile);
    if (!name) {
      // Auto populate name based on filename without extension
      const baseName = selectedFile.name.replace(/\.[^/.]+$/, '');
      setName(baseName.charAt(0).toUpperCase() + baseName.slice(1).replace(/_/g, ' '));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleCreateSampleProject = async () => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('name', 'Sample E-Commerce Database');
      formData.append('userId', userId);
      formData.append('isSample', 'true');

      const res = await fetch('/api/projects', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create sample project.');

      onProjectCreated(data);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Sample project initialization failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a SQLite database file to upload.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('name', name || file.name);
      formData.append('userId', userId);
      formData.append('file', file);

      const res = await fetch('/api/projects', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process SQLite database.');

      onProjectCreated(data);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create project.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Create New Project</h2>
            <p className="text-xs text-slate-400">Upload a SQLite file to explore & query with AI</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center space-x-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Sample Option */}
        <div className="mb-5 rounded-xl border border-brand-500/30 bg-gradient-to-r from-brand-950/60 to-slate-900 p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-brand-400 shrink-0" />
              <span className="text-xs font-bold text-brand-200">Instant Demo Option</span>
            </div>
            <button
              type="button"
              onClick={handleCreateSampleProject}
              disabled={loading}
              className="rounded-lg bg-brand-600 px-3 py-1 text-xs font-semibold text-white shadow-md hover:bg-brand-500 transition-colors disabled:opacity-50"
            >
              Load Sample Database
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Includes Customers, Orders, Products, Employees & Order Items tables ready for instant testing.
          </p>
        </div>

        <div className="my-3 flex items-center">
          <div className="flex-1 border-t border-slate-800" />
          <span className="px-3 text-[11px] font-medium text-slate-500">OR UPLOAD YOUR OWN FILE</span>
          <div className="flex-1 border-t border-slate-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Sales Analytics 2026"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3.5 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>

          {/* Drag & Drop Area */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">SQLite Database File</label>
            <div
              onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                isDragOver
                  ? 'border-brand-500 bg-brand-500/10'
                  : file
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-800 bg-slate-950 hover:border-slate-700'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".db,.sqlite,.sqlite3"
                className="hidden"
                onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />

              {file ? (
                <div className="flex items-center space-x-3 text-emerald-400">
                  <FileCheck className="h-8 w-8" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">{file.name}</p>
                    <p className="text-xs text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="mb-2 h-8 w-8 text-slate-500" />
                  <p className="text-xs font-medium text-slate-300">
                    Click to upload or drag & drop file
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Supports .db, .sqlite, .sqlite3 formats
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !file}
              className="flex items-center space-x-2 rounded-xl bg-brand-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 hover:bg-brand-500 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  <span>Create Project</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
