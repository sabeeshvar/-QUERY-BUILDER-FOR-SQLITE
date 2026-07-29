'use client';

import React from 'react';
import Link from 'next/link';
import { Database, Table, ArrowRight, Clock, FileCode } from 'lucide-react';
import { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const tableCount = project.schemaSummary?.tables?.length || 0;
  const formattedDate = new Date(project.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition-all duration-200 hover:border-brand-500/40 hover:bg-slate-900 hover:shadow-xl hover:shadow-brand-500/5">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 group-hover:scale-105 transition-transform">
            <Database className="h-5 w-5" />
          </div>
          <span className="rounded-full bg-slate-800 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-300">
            {project.sqliteFileName}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-white group-hover:text-brand-300 transition-colors">
          {project.name}
        </h3>

        <div className="mt-3 flex items-center space-x-4 text-xs text-slate-400">
          <div className="flex items-center space-x-1.5">
            <Table className="h-3.5 w-3.5 text-slate-500" />
            <span>{tableCount} {tableCount === 1 ? 'Table' : 'Tables'}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-500" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Table summary badges preview */}
        {project.schemaSummary?.tables && project.schemaSummary.tables.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.schemaSummary.tables.slice(0, 4).map((t) => (
              <span
                key={t.name}
                className="rounded-md bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-slate-800"
              >
                {t.name}
              </span>
            ))}
            {project.schemaSummary.tables.length > 4 && (
              <span className="rounded-md bg-slate-950 px-2 py-0.5 text-[10px] text-slate-500 border border-slate-800">
                +{project.schemaSummary.tables.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
        <span className="text-xs text-slate-500 flex items-center space-x-1">
          <FileCode className="h-3.5 w-3.5 text-brand-400" />
          <span>Ready to Query</span>
        </span>

        <Link
          href={`/project/${project.id}`}
          className="inline-flex items-center space-x-1.5 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md hover:bg-brand-500 transition-colors"
        >
          <span>Open Workspace</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
