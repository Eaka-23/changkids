import React, { useState } from 'react';
import { ArrowRight, Grid, List, Plus, Sparkles } from 'lucide-react';
import { EAKA_STAGE_IMAGES } from '../lib/constants';
import type { ShowProject } from '../types/changkid';

interface ProjectsDashboardPageProps {
  projects: ShowProject[];
  onCreateProject: (title: string) => Promise<void>;
  onOpenProject: (project: ShowProject) => void;
  onLoadDemoProject: () => void;
  onDeleteProject: (projectId: string) => Promise<void>;
}

export const ProjectsDashboardPage: React.FC<ProjectsDashboardPageProps> = ({
  projects,
  onCreateProject,
  onOpenProject,
  onLoadDemoProject,
  onDeleteProject,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [newTitle, setNewTitle] = useState('');
  const [showModal, setShowModal] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await onCreateProject(newTitle.trim());
    setNewTitle('');
    setShowModal(false);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDDDDD] dark:border-[#333333] pb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E60012] mb-2">
            SHOW PRODUCTION WORKSPACES
          </p>
          <h1 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#111111] dark:text-white">
            MY PROJECTS
          </h1>
          <p className="text-sm text-[#333333] dark:text-[#AAAAAA] mt-2">
            จัดการโปรเจกต์การแสดงตั้งแต่ Creative Brief จนถึง Production Plan และ Human Approval
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex border border-[#DDDDDD] dark:border-[#333333]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid View"
              className={`p-2.5 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'bg-white dark:bg-[#1C1C1C] text-[#808080]'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List View"
              className={`p-2.5 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'bg-white dark:bg-[#1C1C1C] text-[#808080]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onLoadDemoProject}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider hover:bg-[#F3F3F3] dark:hover:bg-[#292929] cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#E60012]" />
            DEMO: THAI FUTURE POP
          </button>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            NEW CREATIVE PROJECT
          </button>
        </div>
      </div>

      {showModal && (
        <form
          onSubmit={handleCreate}
          className="border border-[#111111] dark:border-white bg-[#F3F3F3] dark:bg-[#1C1C1C] p-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
        >
          <div className="flex-1">
            <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
              Project Name (ชื่อโปรเจกต์โชว์ใหม่)
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="เช่น SIAM CYBER RITUAL 2026"
              className="w-full px-4 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            CREATE
          </button>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            className="px-4 py-2.5 border border-[#DDDDDD] dark:border-[#333333] text-xs font-semibold uppercase cursor-pointer"
          >
            CANCEL
          </button>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="border border-[#DDDDDD] dark:border-[#333333] p-14 text-center space-y-4">
          <p className="font-display font-bold text-xl text-[#111111] dark:text-white">
            ยังไม่มีโปรเจกต์โชว์ในบัญชีนี้
          </p>
          <p className="text-sm text-[#808080] max-w-md mx-auto">
            กดปุ่ม + NEW CREATIVE PROJECT เพื่อเริ่มต้นจากศูนย์ หรือทดลองเปิดโปรเจกต์ตัวอย่าง THAI FUTURE POP SHOW
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj, idx) => {
            const pct = Math.round((proj.currentStage / 8) * 100);
            const cover = idx % 2 === 0 ? EAKA_STAGE_IMAGES.thaiFuturePop : EAKA_STAGE_IMAGES.scrimProjection;
            return (
              <article
                key={proj.id}
                className="border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#111111] relative overflow-hidden border-b border-[#DDDDDD] dark:border-[#333333]">
                    <img
                      src={cover}
                      alt={proj.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute top-3 left-3 bg-[#111111] text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider">
                      {proj.isDemo ? 'DEMO CONTENT' : proj.visibility.toUpperCase()}
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <p className="text-[11px] font-mono text-[#808080] uppercase">
                      {proj.projectMeta.projectType} · {proj.approvalStatus.toUpperCase()}
                    </p>
                    <h2 className="font-display font-bold text-lg text-[#111111] dark:text-white leading-snug">
                      {proj.title}
                    </h2>
                    <p className="text-xs text-[#333333] dark:text-[#AAAAAA] line-clamp-2">
                      {proj.briefData.objective || 'ยังไม่ได้กำหนด Creative Brief'}
                    </p>
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#808080]">
                        <span>PROGRESS</span>
                        <span>{pct}% (STAGE {proj.currentStage}/8)</span>
                      </div>
                      <div className="h-1 w-full bg-[#F3F3F3] dark:bg-[#292929]">
                        <div className="h-full bg-[#E60012]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-[#DDDDDD] dark:border-[#333333] flex items-center justify-between">
                  {!proj.isDemo ? (
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      className="text-xs text-[#808080] hover:text-[#E60012] cursor-pointer"
                    >
                      Delete
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-[#808080]">SAMPLE</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#111111] dark:text-white hover:text-[#E60012] cursor-pointer"
                  >
                    Continue Project
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] divide-y divide-[#DDDDDD] dark:divide-[#333333]">
          {projects.map((proj) => {
            const pct = Math.round((proj.currentStage / 8) * 100);
            return (
              <div key={proj.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F3F3F3] dark:hover:bg-[#292929] transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-[#111111] dark:text-white truncate">{proj.title}</p>
                  <p className="text-xs font-mono text-[#808080] mt-0.5">
                    {proj.projectMeta.projectType} · {proj.projectMeta.durationMinutes} min · {proj.projectMeta.castSize} cast · {proj.approvalStatus.toUpperCase()}
                  </p>
                </div>
                <div className="w-32 hidden sm:block">
                  <div className="text-[11px] font-mono tabular-nums text-[#808080] mb-1">{pct}%</div>
                  <div className="h-1 bg-[#DDDDDD] dark:bg-[#333333]">
                    <div className="h-full bg-[#E60012]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProject(proj)}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#111111] dark:bg-white text-white dark:text-[#111111] hover:bg-[#E60012] hover:text-white transition-colors cursor-pointer"
                >
                  Open Studio
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
