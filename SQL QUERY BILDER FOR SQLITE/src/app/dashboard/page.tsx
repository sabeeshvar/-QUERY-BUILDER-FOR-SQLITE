'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { Header } from '@/components/common/Header';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { FileUploadModal } from '@/components/dashboard/FileUploadModal';
import { Project } from '@/types';
import { Plus, Database, Sparkles, FolderKanban, ShieldCheck, FileCheck } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Check demo user in localStorage first
    const demoUser = localStorage.getItem('sql01_demo_user');

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        fetchProjects(firebaseUser.uid);
      } else if (demoUser) {
        const parsed = JSON.parse(demoUser);
        setUser(parsed);
        fetchProjects(parsed.uid);
      } else {
        // Allow guest/demo access seamlessly
        const guestUser = { uid: 'guest_user', email: 'guest@sql01.app' };
        setUser(guestUser);
        fetchProjects(guestUser.uid);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchProjects = async (uid: string) => {
    try {
      const res = await fetch(`/api/projects?userId=${uid}`);
      const data = await res.json();
      if (data.projects && data.projects.length > 0) {
        setProjects(data.projects);
      } else {
        // Load default local sample project into state
        createDefaultSampleProject(uid);
      }
    } catch (e) {
      console.warn('Error fetching projects:', e);
      createDefaultSampleProject(uid);
    }
  };

  const createDefaultSampleProject = async (uid: string) => {
    try {
      const formData = new FormData();
      formData.append('name', 'Sample E-Commerce Database');
      formData.append('userId', uid);
      formData.append('isSample', 'true');

      const res = await fetch('/api/projects', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.id) {
        setProjects([data]);
      }
    } catch (e) {
      console.error('Sample project creation error:', e);
    }
  };

  const handleProjectCreated = (newProject: Project) => {
    setProjects(prev => [newProject, ...prev]);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header userEmail={user?.email} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-8 border-b border-slate-800/80 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-brand-400 mb-1">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">SQL-01 Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Your Projects</h1>
            <p className="mt-1 text-sm text-slate-400">
              Upload a SQLite database file or open a project to query in natural English.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 hover:from-brand-500 hover:to-brand-400 transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>

        {/* Projects Grid */}
        <div className="mt-8">
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[350px] rounded-3xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 mb-4">
                <Database className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-white">No Projects Found</h3>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Upload your SQLite file (.db, .sqlite, .sqlite3) or load our pre-built e-commerce dataset to get started instantly.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-5 inline-flex items-center space-x-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-500 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Upload SQLite Database</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* File Upload Modal */}
      <FileUploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProjectCreated={handleProjectCreated}
        userId={user?.uid || 'guest'}
      />
    </div>
  );
}
