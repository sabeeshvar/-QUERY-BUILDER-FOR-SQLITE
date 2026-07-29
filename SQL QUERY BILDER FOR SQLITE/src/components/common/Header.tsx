'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Database, LogOut, Sparkles, User, FolderKanban, Cpu } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { GroqSettingsModal } from './GroqSettingsModal';

interface HeaderProps {
  userEmail?: string | null;
  projectName?: string;
}

export const Header: React.FC<HeaderProps> = ({ userEmail, projectName }) => {
  const [isGroqModalOpen, setIsGroqModalOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      window.location.href = '/login';
    } catch (e) {
      console.error('Sign out error:', e);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand logo & tagline */}
          <div className="flex items-center space-x-3">
            <Link href="/dashboard" className="flex items-center space-x-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-lg font-bold text-white tracking-tight">SQL-01</span>
                <span className="ml-2 hidden sm:inline-block rounded-md bg-brand-500/10 px-2 py-0.5 text-xs font-medium text-brand-400 border border-brand-500/20">
                  SQLite AI
                </span>
              </div>
            </Link>

            {projectName && (
              <div className="hidden md:flex items-center space-x-2 border-l border-slate-800 pl-4">
                <FolderKanban className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-300 max-w-[200px] truncate">
                  {projectName}
                </span>
              </div>
            )}
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsGroqModalOpen(true)}
              className="flex items-center space-x-1.5 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300 hover:border-brand-500/50 hover:text-white transition-all"
              title="Groq AI Settings"
            >
              <Cpu className="h-3.5 w-3.5 text-brand-400" />
              <span className="hidden sm:inline font-mono">Groq AI</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            {userEmail ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex items-center space-x-2 rounded-full bg-slate-900 px-3 py-1 border border-slate-800">
                  <User className="h-3.5 w-3.5 text-brand-400" />
                  <span className="text-xs font-medium text-slate-300">{userEmail}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center space-x-1.5 rounded-lg bg-brand-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-brand-500 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <GroqSettingsModal
        isOpen={isGroqModalOpen}
        onClose={() => setIsGroqModalOpen(false)}
      />
    </>
  );
};
