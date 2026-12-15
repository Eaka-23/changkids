import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Loader2, Sparkles } from 'lucide-react';
import { EAKA_STAGE_IMAGES } from '../lib/constants';
import type { ReferenceItem, ShowProject } from '../types/changkid';

interface HomePageProps {
  onRunMasterPrompt: (prompt: string) => Promise<void>;
  isRunningPrompt: boolean;
  onNavigate: (page: 'explore' | 'collection' | 'projects' | 'studio' | 'dna') => void;
  onOpenProject: (project: ShowProject) => void;
  onLoadDemoProject: () => void;
  recentProjects: ShowProject[];
  recommendedRefs: ReferenceItem[];
}

export const HomePage: React.FC<HomePageProps> = ({
  onRunMasterPrompt,
  isRunningPrompt,
  onNavigate,
  onOpenProject,
  onLoadDemoProject,
  recentProjects,
  recommendedRefs,
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isRunningPrompt) return;
    await onRunMasterPrompt(prompt.trim());
  };

  const quickActions = [
    {
      num: '01',
      en: 'FIND REF',
      th: 'ค้นหาเรฟ',
      desc: 'ค้นหาแรงบันดาลใจการแสดงจริงผ่าน Google Search Grounding',
      action: () => onNavigate('explore'),
    },
    {
      num: '02',
      en: 'DECODE REF',
      th: 'วิเคราะห์เรฟ',
      desc: 'ถอดรหัสองค์ประกอบภาพ แสง จังหวะ และวิธีต่อยอดจากเรฟที่ชอบ',
      action: () => onNavigate('collection'),
    },
    {
      num: '03',
      en: 'BIG IDEA',
      th: 'คิดไอเดีย',
      desc: 'ใช้ Creative Transformation Engine แปลงเรฟเป็น 3 แนวคิดใหม่',
      action: () => onNavigate('studio'),
    },
    {
      num: '04',
      en: 'CREATE SHOW',
      th: 'สร้างสรรค์โชว์',
      desc: 'ออกแบบ Show Concept Book, Timeline, Cue Sheet และแผนผลิต',
      action: () => onNavigate('projects'),
    },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-16">
      {/* HERO EDITORIAL SPLIT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#808080] dark:text-[#AAAAAA]">
              FIND. THINK. TRANSFORM. CREATE.
            </p>
            <h1 className="font-display font-bold text-5xl sm:text-6xl xl:text-[80px] leading-[0.95] tracking-tight text-[#111111] dark:text-white text-balance">
              WHAT&apos;S YOUR
              <br />
              NEXT SHOW<span className="text-[#E60012]">?</span>
            </h1>
            <p className="text-lg md:text-xl text-[#333333] dark:text-[#CCCCCC] max-w-2xl leading-relaxed">
              วันนี้อยากสร้างโชว์อะไร ให้ช่างคิดช่วยคิดด้วยกัน — จากเรฟที่ชอบ สู่โชว์ที่ใช่
            </p>
          </div>

          {/* LARGE AI PROMPT INPUT */}
          <form
            onSubmit={handleSubmit}
            className="border border-[#111111] dark:border-[#444444] bg-white dark:bg-[#1C1C1C] p-4 md:p-5 space-y-4"
          >
            <label htmlFor="home-master-prompt" className="block text-xs font-mono uppercase tracking-wider text-[#808080] dark:text-[#AAAAAA]">
              CHANGKID MASTER AGENT · บอกโจทย์หรือสิ่งที่อยู่ในหัว
            </label>
            <textarea
              id="home-master-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="อยากสร้างโชว์เปิดตัวศิลปินหญิงที่ผสมความเป็นไทยกับ Futuristic K-Pop"
              className="w-full resize-none bg-transparent text-base md:text-lg text-[#111111] dark:text-white placeholder:text-[#808080] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DDDDDD] dark:border-[#333333]">
              <button
                type="button"
                onClick={() =>
                  setPrompt('อยากสร้างโชว์เปิดตัวศิลปินหญิงที่ผสมความเป็นไทยกับ Futuristic K-Pop')
                }
                className="text-xs text-[#333333] dark:text-[#AAAAAA] hover:text-[#E60012] underline underline-offset-4 cursor-pointer"
              >
                ใส่โจทย์ตัวอย่าง: Thai Future Pop
              </button>
              <button
                type="submit"
                disabled={isRunningPrompt || !prompt.trim()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#111111] dark:hover:bg-white dark:hover:text-[#111111] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isRunningPrompt ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    RUNNING MASTER AGENT...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    START WITH MASTER AGENT
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* HERO STAGE PHOTOGRAPH */}
        <div className="lg:col-span-5 relative min-h-[320px] border border-[#DDDDDD] dark:border-[#333333] overflow-hidden bg-[#111111]">
          <img
            src={EAKA_STAGE_IMAGES.hero}
            alt="Contemporary minimalist stage lighting silhouette"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 text-white space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E60012]">
              CORE TRANSFORMATION FORMULA
            </p>
            <p className="text-sm font-medium leading-relaxed text-white/95">
              Creative Identity + Creative Brief + Reference + Creative Transformation = Original Creative Show
            </p>
          </div>
        </div>
      </section>

      {/* 4 LARGE QUICK ACTION CARDS */}
      <section className="space-y-5">
        <div className="flex items-end justify-between border-b border-[#DDDDDD] dark:border-[#333333] pb-3">
          <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#808080] dark:text-[#AAAAAA]">
            CREATIVE WORKFLOW ENTRY
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('dna')}
            className="text-xs font-medium text-[#111111] dark:text-white hover:text-[#E60012] transition-colors cursor-pointer"
          >
            ตั้งค่า Creative DNA ของคุณ →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#DDDDDD] dark:bg-[#333333] border border-[#DDDDDD] dark:border-[#333333]">
          {quickActions.map((card) => (
            <button
              key={card.num}
              type="button"
              onClick={card.action}
              className="group text-left bg-white dark:bg-[#1C1C1C] p-6 hover:bg-[#F3F3F3] dark:hover:bg-[#292929] transition-colors flex flex-col justify-between min-h-[190px] cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-2xl font-bold text-[#111111] dark:text-white group-hover:text-[#E60012] transition-colors tabular-nums">
                  {card.num}
                </span>
                <ArrowUpRight className="w-5 h-5 text-[#808080] group-hover:text-[#E60012] transition-colors" />
              </div>
              <div className="space-y-1.5 mt-6">
                <p className="font-display font-bold text-lg tracking-tight text-[#111111] dark:text-white">
                  {card.en}
                </p>
                <p className="text-sm font-semibold text-[#E60012]">{card.th}</p>
                <p className="text-xs text-[#333333] dark:text-[#AAAAAA] leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* DEMO PROJECT SPOTLIGHT + RECENT PROJECTS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 border border-[#111111] dark:border-[#333333] bg-[#111111] text-white p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#AAAAAA]">
              <span>SAMPLE DEMONSTRATION PROJECT</span>
              <span className="text-[#E60012]">DEMO CONTENT</span>
            </div>
            <h3 className="font-display font-bold text-2xl md:text-3xl tracking-tight">
              THAI FUTURE POP SHOW
            </h3>
            <p className="text-sm text-[#CCCCCC] leading-relaxed">
              โปรเจกต์สาธิตครบวงจร: สร้างโชว์เปิดตัวศิลปินที่นำความเป็นไทยมาผสมผสานกับ K-Pop และ AI Visual พร้อม 3 Big Ideas, Show Concept Book และตาราง Cue Sheet
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onLoadDemoProject}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
            >
              เปิดดูโปรเจกต์สาธิตใน Studio
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-[#DDDDDD] dark:border-[#333333] pb-3">
            <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#808080] dark:text-[#AAAAAA]">
              MY RECENT PROJECTS ({recentProjects.length})
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-[#111111] dark:text-white hover:text-[#E60012] cursor-pointer"
            >
              ดูทั้งหมด →
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#808080] dark:text-[#AAAAAA]">
                ยังไม่มีโปรเจกต์ที่กำลังพัฒนา — พิมพ์โจทย์ด้านบนหรือเปิดโปรเจกต์สาธิตได้ทันที
              </p>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="px-4 py-2 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-[#111111] transition-colors cursor-pointer"
              >
                + NEW CREATIVE PROJECT
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#DDDDDD] dark:divide-[#333333]">
              {recentProjects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111111] dark:text-white truncate">
                      {proj.title}
                    </p>
                    <p className="text-xs text-[#808080] dark:text-[#AAAAAA] font-mono mt-0.5">
                      Stage {proj.currentStage}/8 · {proj.projectMeta.projectType} · {proj.approvalStatus.toUpperCase()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProject(proj)}
                    className="px-3.5 py-1.5 text-xs font-semibold border border-[#111111] dark:border-[#444444] hover:bg-[#E60012] hover:border-[#E60012] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RECOMMENDED CURATED REFERENCES */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#DDDDDD] dark:border-[#333333] pb-3">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#808080] dark:text-[#AAAAAA]">
              CURATED INSPIRATION · DEMONSTRATION ARCHIVE
            </h2>
            <p className="text-lg font-bold text-[#111111] dark:text-white mt-1">
              Recommended Show References
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-xs font-semibold text-[#111111] dark:text-white hover:text-[#E60012] cursor-pointer"
          >
            Explore All References →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendedRefs.slice(0, 4).map((item) => (
            <article
              key={item.id}
              className="border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] flex flex-col justify-between group"
            >
              <div>
                <div className="aspect-[4/3] bg-[#F3F3F3] dark:bg-[#292929] overflow-hidden border-b border-[#DDDDDD] dark:border-[#333333]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <p className="text-[11px] font-mono text-[#808080] dark:text-[#AAAAAA]">
                    {item.category} · {item.platform}
                  </p>
                  <h3 className="text-sm font-bold text-[#111111] dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#333333] dark:text-[#AAAAAA] line-clamp-2 leading-relaxed">
                    {item.moodNotes}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#DDDDDD] dark:border-[#333333] flex items-center justify-between text-xs">
                <span className="font-mono text-[#808080]">{item.tags.slice(0, 2).join(' · ')}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="font-semibold text-[#E60012] hover:underline cursor-pointer"
                >
                  Inspect
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
