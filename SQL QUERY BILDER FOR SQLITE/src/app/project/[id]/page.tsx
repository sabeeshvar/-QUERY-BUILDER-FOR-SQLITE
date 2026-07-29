'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { Header } from '@/components/common/Header';
import { SchemaExplorer } from '@/components/project/SchemaExplorer';
import { QueryInput } from '@/components/project/QueryInput';
import { ResultTable } from '@/components/project/ResultTable';
import { TabsPanel } from '@/components/project/TabsPanel';
import { Project, QueryLogRecord } from '@/types';
import { ArrowLeft, History, MessageSquare, Sparkles, Database, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function ProjectWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [user, setUser] = useState<any>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loadingProject, setLoadingProject] = useState(true);

  const [queryLoading, setQueryLoading] = useState(false);
  const [currentQueryLog, setCurrentQueryLog] = useState<QueryLogRecord | null>(null);
  const [historyLogs, setHistoryLogs] = useState<QueryLogRecord[]>([]);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [activePromptText, setActivePromptText] = useState<string>('');

  // Mobile/responsive panel toggles
  const [showLeftSidebar, setShowLeftSidebar] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  useEffect(() => {
    const demoUser = localStorage.getItem('sql01_demo_user');

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
      } else if (demoUser) {
        setUser(JSON.parse(demoUser));
      } else {
        setUser({ uid: 'guest_user', email: 'guest@sql01.app' });
      }
    });

    if (projectId) {
      loadProjectDetails(projectId);
    }

    return () => unsubscribe();
  }, [projectId]);

  const loadProjectDetails = async (id: string) => {
    setLoadingProject(true);
    try {
      // First try to fetch project metadata from API
      const res = await fetch(`/api/projects?userId=${user?.uid || 'guest'}`);
      const data = await res.json();
      const found = data.projects?.find((p: Project) => p.id === id);

      if (found) {
        setProject(found);
      } else {
        // Fallback initialize sample project metadata
        const sampleRes = await fetch('/api/projects', {
          method: 'POST',
          body: new URLSearchParams({ name: 'Sample E-Commerce Database', isSample: 'true' }),
        });
        const sampleData = await sampleRes.json();
        setProject(sampleData);
      }
    } catch (e) {
      console.warn('Error loading project:', e);
    } finally {
      setLoadingProject(false);
    }
  };

  const handleRunQuery = async (question: string) => {
    if (!question.trim()) return;

    setQueryLoading(true);
    setQueryError(null);

    try {
      const res = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          userQuestion: question,
          sqliteStoragePath: project?.sqliteStoragePath,
          schemaSummaryText: project?.schemaSummary?.compactText,
        }),
      });

      const data: QueryLogRecord = await res.json();

      if (!res.ok) {
        throw new Error((data as any).error || 'Failed to process query.');
      }

      setCurrentQueryLog(data);
      setHistoryLogs(prev => [data, ...prev]);

      if (data.status === 'blocked') {
        setQueryError(data.errorMessage || 'Query was blocked by security safety engine.');
      } else if (data.status === 'error') {
        setQueryError(data.errorMessage || 'SQLite query execution failed.');
      }
    } catch (err: any) {
      setQueryError(err.message || 'An unexpected error occurred.');
    } finally {
      setQueryLoading(false);
    }
  };

  if (loadingProject) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      {/* Top Header */}
      <Header userEmail={user?.email} projectName={project?.name} />

      {/* Main 3-Panel Workspace Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL: Schema Explorer */}
        <div
          className={`${
            showLeftSidebar ? 'w-80' : 'w-0'
          } transition-all duration-300 relative shrink-0 overflow-hidden border-r border-slate-800/80 bg-slate-950`}
        >
          <SchemaExplorer
            schemaSummary={project?.schemaSummary || null}
            onSelectPrompt={(prompt) => setActivePromptText(prompt)}
          />
        </div>

        {/* Left Toggle Button */}
        <button
          onClick={() => setShowLeftSidebar(!showLeftSidebar)}
          className="absolute left-0 top-1/2 z-20 -translate-y-1/2 rounded-r-lg border border-l-0 border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:text-white"
          title={showLeftSidebar ? 'Collapse Schema Explorer' : 'Expand Schema Explorer'}
        >
          {showLeftSidebar ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>

        {/* CENTER PANEL: Query Experience & Results */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950/40 p-4 lg:p-6 overflow-y-auto space-y-6">
          {/* Top Bar with Back Link */}
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Projects</span>
            </Link>

            <div className="flex items-center space-x-2">
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-mono text-slate-300 border border-slate-800">
                {project?.sqliteFileName || 'database.db'}
              </span>
            </div>
          </div>

          {/* Natural Language Input Component */}
          <QueryInput
            onSubmit={handleRunQuery}
            loading={queryLoading}
            activePrompt={activePromptText}
          />

          {/* Main Results Table Output */}
          <ResultTable
            result={currentQueryLog?.resultPreview || null}
            loading={queryLoading}
            error={queryError}
          />

          {/* Chat-Style History of Past Questions */}
          {historyLogs.length > 0 && (
            <div className="mt-8 border-t border-slate-800/80 pt-6">
              <div className="flex items-center space-x-2 mb-4">
                <History className="h-4 w-4 text-brand-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Query Execution History ({historyLogs.length})
                </h3>
              </div>

              <div className="space-y-3">
                {historyLogs.map((log, idx) => (
                  <div
                    key={idx}
                    onClick={() => setCurrentQueryLog(log)}
                    className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all ${
                      currentQueryLog === log
                        ? 'border-brand-500/50 bg-slate-900 text-white shadow-md'
                        : 'border-slate-800/80 bg-slate-900/40 text-slate-300 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <MessageSquare className="h-4 w-4 text-brand-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{log.userQuestion}</p>
                        <p className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
                          {log.generatedSql || log.errorMessage}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 ml-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          log.status === 'success'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANEL: SQL / Explanation / Safety / Query Plan */}
        <div
          className={`${
            showRightPanel ? 'w-96' : 'w-0'
          } transition-all duration-300 relative shrink-0 overflow-hidden border-l border-slate-800/80 bg-slate-950`}
        >
          <TabsPanel queryLog={currentQueryLog} />
        </div>
      </div>
    </div>
  );
}
