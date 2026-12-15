import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Printer,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  SEVEN_AGENTS,
  STUDIO_WORKFLOW_STEPS,
  generateProjectMarkdown,
} from '../lib/constants';
import type {
  AgentId,
  AgentOperationalStatus,
  CreativeProfile,
  ReferenceItem,
  ShowProject,
} from '../types/changkid';
import { StageBlockingCanvas } from './StageBlockingCanvas';

interface AiCreativeStudioProps {
  project: ShowProject;
  profile: CreativeProfile;
  allReferences: ReferenceItem[];
  onSaveProject: (updated: ShowProject) => Promise<void>;
  onDuplicateProject: (source: ShowProject) => Promise<void>;
  isSaving: boolean;
}

export const AiCreativeStudio: React.FC<AiCreativeStudioProps> = ({
  project,
  profile,
  allReferences,
  onSaveProject,
  onDuplicateProject,
  isSaving,
}) => {
  const [draft, setDraft] = useState<ShowProject>(project);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<'workflow' | 'canvas' | 'chat'>('canvas');

  // Agent operational statuses
  const [activeAgent, setActiveAgent] = useState<AgentId>('master');
  const [agentStatuses, setAgentStatuses] = useState<Record<AgentId, AgentOperationalStatus>>({
    master: 'Completed',
    dna: 'Completed',
    reference: 'Waiting',
    insight: 'Waiting',
    bigIdea: project.bigIdeaStage.ideas.length > 0 ? 'Requires Human Approval' : 'Waiting',
    showDesign: project.showDesignStage.cues.length > 0 ? 'Requires Human Approval' : 'Waiting',
    production: project.productionPlan.budgetItems.length > 0 ? 'Completed' : 'Waiting',
  });

  // UI interactive states
  const [sparkInput, setSparkInput] = useState('');
  const [selectedCueIdx, setSelectedCueIdx] = useState(0);
  const [workingAgent, setWorkingAgent] = useState<AgentId | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Chat console
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'agent'; agent: string; text: string }[]>([
    {
      role: 'agent',
      agent: 'Master Agent',
      text: `พร้อมช่วยดูแลโปรเจกต์ "${project.title}" เลือก Agent ด้านบนหรือพิมพ์คำสั่งเพื่อปรับแก้โชว์ได้ทันที`,
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  React.useEffect(() => {
    setDraft(project);
  }, [project]);

  const isLocked = draft.approvalStatus === 'approved';
  const attachedRefs = allReferences.filter((r) =>
    draft.referenceStage.attachedRefIds.includes(r.id)
  );

  const setStatus = (agent: AgentId, status: AgentOperationalStatus) => {
    setAgentStatuses((prev) => ({ ...prev, [agent]: status }));
  };

  const persist = async (next: ShowProject) => {
    setDraft(next);
    await onSaveProject(next);
  };

  // AGENT 01: Master Brief Spark
  const handleRunMasterSpark = async () => {
    if (!sparkInput.trim() || isLocked) return;
    setErrorMsg('');
    setWorkingAgent('master');
    setStatus('master', 'Working');
    try {
      const res = await fetch('/api/agents/master-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPrompt: sparkInput.trim(),
          role: profile.role,
          venueType: draft.projectMeta.venueType,
          durationMinutes: draft.projectMeta.durationMinutes,
          castSize: draft.projectMeta.castSize,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Master Agent error');

      const next: ShowProject = {
        ...draft,
        title: data.projectTitle || draft.title,
        projectMeta: {
          ...draft.projectMeta,
          projectType: data.projectType || draft.projectMeta.projectType,
          venueType: data.venueType || draft.projectMeta.venueType,
          targetAudience: data.targetAudience || draft.projectMeta.targetAudience,
        },
        briefData: {
          ...draft.briefData,
          theme: data.theme || draft.briefData.theme,
          objective: data.objective || draft.briefData.objective,
          coreMessage: data.coreMessage || draft.briefData.coreMessage,
          emotionalArc: data.emotionalArc || draft.briefData.emotionalArc,
          constraints: data.constraints || draft.briefData.constraints,
          painPointSpark: data.painPointSpark || draft.briefData.painPointSpark,
        },
      };
      await persist(next);
      setStatus('master', 'Completed');
    } catch (err) {
      setStatus('master', 'Failed');
      setErrorMsg(err instanceof Error ? err.message : 'Master Agent failed');
    } finally {
      setWorkingAgent(null);
    }
  };

  // AGENT 05: Creative Transformation Engine -> 3 Big Ideas
  const handleRunTransform = async () => {
    if (isLocked) return;
    setErrorMsg('');
    setWorkingAgent('bigIdea');
    setStatus('bigIdea', 'Working');
    try {
      const res = await fetch('/api/agents/transform-big-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draft.title,
          projectMeta: draft.projectMeta,
          briefData: draft.briefData,
          dnaSummary: draft.briefData.useOwnerDna ? profile.dnaReport?.creativeStyle || profile.creativeStyle : '',
          references: attachedRefs,
          userSpark: draft.bigIdeaStage.customDirection,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Big Idea Agent error');

      const next: ShowProject = {
        ...draft,
        currentStage: Math.max(draft.currentStage, 5),
        bigIdeaStage: {
          ...draft.bigIdeaStage,
          transformationSteps: data.transformationSteps || draft.bigIdeaStage.transformationSteps,
          ideas: data.ideas || [],
          selectedIdeaIndex: 0,
        },
      };
      await persist(next);
      setStatus('bigIdea', 'Requires Human Approval');
    } catch (err) {
      setStatus('bigIdea', 'Failed');
      setErrorMsg(err instanceof Error ? err.message : 'Big Idea transformation failed');
    } finally {
      setWorkingAgent(null);
    }
  };

  // AGENT 06: Show Design Agent
  const handleRunShowDesign = async () => {
    if (isLocked) return;
    const selectedIdea =
      draft.bigIdeaStage.ideas[draft.bigIdeaStage.selectedIdeaIndex] ??
      draft.bigIdeaStage.ideas[0];
    if (!selectedIdea) {
      setErrorMsg('กรุณาสร้างและเลือก Big Idea ในขั้นตอน 05 ก่อนออกแบบการแสดง');
      return;
    }
    setErrorMsg('');
    setWorkingAgent('showDesign');
    setStatus('showDesign', 'Working');
    try {
      const res = await fetch('/api/agents/design-show', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draft.title,
          projectMeta: draft.projectMeta,
          briefData: draft.briefData,
          selectedIdea,
          customDirection: draft.bigIdeaStage.customDirection,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Show Design Agent error');

      const next: ShowProject = {
        ...draft,
        currentStage: Math.max(draft.currentStage, 6),
        developmentStage: {
          movementMotif: data.movementMotif || '',
          stagingPrinciple: data.stagingPrinciple || '',
          acts: data.acts || [],
        },
        showDesignStage: {
          directions: data.directions || draft.showDesignStage.directions,
          cues: data.cues || [],
          techSummary: data.techSummary || '',
        },
      };
      await persist(next);
      setSelectedCueIdx(0);
      setStatus('showDesign', 'Requires Human Approval');
    } catch (err) {
      setStatus('showDesign', 'Failed');
      setErrorMsg(err instanceof Error ? err.message : 'Show Design Agent failed');
    } finally {
      setWorkingAgent(null);
    }
  };

  // AGENT 07: Production Agent
  const handleRunProduction = async () => {
    if (isLocked) return;
    setErrorMsg('');
    setWorkingAgent('production');
    setStatus('production', 'Working');
    try {
      const res = await fetch('/api/agents/production-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: draft.title,
          projectMeta: draft.projectMeta,
          briefData: draft.briefData,
          showDesignStage: draft.showDesignStage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Production Agent error');

      const next: ShowProject = {
        ...draft,
        currentStage: Math.max(draft.currentStage, 7),
        productionPlan: {
          feasibilityNotes: data.feasibilityNotes || '',
          equipmentList: data.equipmentList || [],
          budgetItems: data.budgetItems || [],
          rehearsalPlan: data.rehearsalPlan || [],
          safetyAndRisks: data.safetyAndRisks || '',
        },
      };
      await persist(next);
      setStatus('production', 'Completed');
    } catch (err) {
      setStatus('production', 'Failed');
      setErrorMsg(err instanceof Error ? err.message : 'Production Agent failed');
    } finally {
      setWorkingAgent(null);
    }
  };

  // Conversational AI Console
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;
    const msg = chatInput.trim();
    const agentInfo = SEVEN_AGENTS.find((a) => a.id === activeAgent);
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', agent: 'Creator', text: msg }]);
    setIsChatLoading(true);
    try {
      const res = await fetch('/api/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeAgent,
          userRole: profile.role,
          projectContext: {
            title: draft.title,
            meta: draft.projectMeta,
            brief: draft.briefData,
            selectedIdea: draft.bigIdeaStage.ideas[draft.bigIdeaStage.selectedIdeaIndex],
            attachedRefTitles: attachedRefs.map((r) => r.title),
          },
          userMessage: msg,
          history: chatMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat error');
      setChatMessages((prev) => [
        ...prev,
        { role: 'agent', agent: agentInfo?.name || 'ChangKid AI', text: data.reply || '' },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          agent: 'System',
          text: err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI',
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeCue = draft.showDesignStage.cues[selectedCueIdx] ?? null;
  const totalBudget = draft.productionPlan.budgetItems.reduce(
    (sum, item) => sum + (Number(item.estimatedCostThb) || 0),
    0
  );

  return (
    <div className="min-h-[calc(100vh-65px)] flex flex-col">
      {/* STUDIO SUB-HEADER */}
      <div className="border-b border-[#DDDDDD] dark:border-[#333333] bg-[#F3F3F3] dark:bg-[#1C1C1C] px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setLeftOpen((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-[11px] font-mono cursor-pointer"
          >
            {leftOpen ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            WORKFLOW
          </button>
          <span className="font-bold text-sm text-[#111111] dark:text-white truncate">
            {draft.title}
          </span>
          <span className="text-[11px] font-mono uppercase text-[#E60012] whitespace-nowrap">
            {draft.isDemo ? 'DEMO MODE' : draft.approvalStatus.toUpperCase()}
          </span>
        </div>

        {/* MOBILE PANEL SWITCHER */}
        <div className="flex lg:hidden border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111]">
          {(['workflow', 'canvas', 'chat'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMobilePanel(tab)}
              className={`px-3 py-1 text-[11px] font-mono uppercase cursor-pointer ${
                mobilePanel === tab ? 'bg-[#E60012] text-white' : 'text-[#808080]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {!isLocked && (
            <button
              type="button"
              onClick={() => persist(draft)}
              disabled={isSaving}
              className="px-3.5 py-1.5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              {isSaving ? 'SAVING...' : 'SAVE PROJECT'}
            </button>
          )}
          {isLocked && (
            <button
              type="button"
              onClick={() => onDuplicateProject(draft)}
              className="px-3.5 py-1.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              DUPLICATE NEW VERSION
            </button>
          )}
          <button
            type="button"
            onClick={() => setRightOpen((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-[11px] font-mono cursor-pointer"
          >
            CHANGKID AI
            {rightOpen ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 3-PANEL STUDIO BODY */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* LEFT PANEL — PROJECT WORKFLOW (~240px) */}
        <aside
          className={`${leftOpen ? 'lg:w-[248px]' : 'lg:hidden'} ${
            mobilePanel === 'workflow' ? 'block' : 'hidden lg:block'
          } shrink-0 bg-[#F3F3F3] dark:bg-[#1C1C1C] border-r border-[#DDDDDD] dark:border-[#333333] p-4 space-y-6 no-print`}
        >
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#808080] mb-3">
              WORKFLOW STEPS
            </p>
            <div className="space-y-1">
              {STUDIO_WORKFLOW_STEPS.map((s) => {
                const active = draft.currentStage === s.step;
                return (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => {
                      setDraft({ ...draft, currentStage: s.step });
                      setActiveAgent(s.agent);
                      setMobilePanel('canvas');
                    }}
                    className={`w-full text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E60012] bg-white dark:bg-[#111111] text-[#111111] dark:text-white'
                        : 'border-transparent hover:bg-white/60 dark:hover:bg-[#292929] text-[#333333] dark:text-[#CCCCCC]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-xs font-bold ${active ? 'text-[#E60012]' : 'text-[#808080]'}`}>
                        {s.code}
                      </span>
                      {active && <span className="w-1.5 h-1.5 bg-[#E60012]" />}
                    </div>
                    <p className="text-xs font-bold mt-0.5">{s.title}</p>
                    <p className="text-[11px] text-[#808080]">{s.th}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#DDDDDD] dark:border-[#333333] pt-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#808080] mb-2.5">
              AGENT OPERATIONAL STATUS
            </p>
            <div className="space-y-2 text-[11px]">
              {SEVEN_AGENTS.map((ag) => (
                <div key={ag.id} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-[#111111] dark:text-white">
                    {ag.code}. {ag.name}
                  </span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      agentStatuses[ag.id] === 'Working'
                        ? 'text-[#E60012] font-bold'
                        : agentStatuses[ag.id] === 'Requires Human Approval'
                        ? 'text-[#E60012]'
                        : agentStatuses[ag.id] === 'Completed'
                        ? 'text-[#111111] dark:text-white'
                        : 'text-[#808080]'
                    }`}
                  >
                    {agentStatuses[ag.id]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER PANEL — CREATIVE CANVAS */}
        <main
          className={`flex-1 min-w-0 bg-white dark:bg-[#111111] p-6 md:p-10 overflow-y-auto ${
            mobilePanel === 'canvas' ? 'block' : 'hidden lg:block'
          }`}
        >
          {errorMsg && (
            <div className="mb-6 border border-[#E60012] bg-[#E60012]/5 px-4 py-3 text-sm text-[#E60012]">
              {errorMsg}
            </div>
          )}

          {/* STAGE 01: CREATIVE BRIEF & PROJECT INFO */}
          {draft.currentStage === 1 && (
            <div className="max-w-4xl space-y-8">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4">
                <p className="text-xs font-mono text-[#E60012]">01 — CREATIVE BRIEF & PROJECT INFO</p>
                <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                  กำหนดโจทย์และข้อมูลโปรเจกต์
                </h2>
              </div>

              {/* Quick Pain-Point Spark */}
              <div className="border border-[#111111] dark:border-[#444444] bg-[#F3F3F3] dark:bg-[#1C1C1C] p-5 space-y-3">
                <p className="text-xs font-mono uppercase text-[#E60012]">
                  MASTER AGENT SPARK · แก้ปัญหาคิดไม่ออก
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    disabled={isLocked}
                    value={sparkInput}
                    onChange={(e) => setSparkInput(e.target.value)}
                    placeholder="โยนไอเดียสั้นๆ เช่น อยากทำโชว์เปิดงานเทศกาลแสงสีที่ใช้คน 8 คน"
                    className="flex-1 px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
                  />
                  <button
                    type="button"
                    disabled={isLocked || workingAgent === 'master' || !sparkInput.trim()}
                    onClick={handleRunMasterSpark}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                  >
                    {workingAgent === 'master' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    AUTO-DRAFT BRIEF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Project Name</label>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Project Type</label>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={draft.projectMeta.projectType}
                    onChange={(e) =>
                      setDraft({ ...draft, projectMeta: { ...draft.projectMeta, projectType: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Artist / Performer</label>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={draft.projectMeta.artistOrPerformer}
                    onChange={(e) =>
                      setDraft({ ...draft, projectMeta: { ...draft.projectMeta, artistOrPerformer: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Venue & Stage Size</label>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={draft.projectMeta.venueType}
                    onChange={(e) =>
                      setDraft({ ...draft, projectMeta: { ...draft.projectMeta, venueType: e.target.value } })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Show Duration (Minutes)</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    disabled={isLocked}
                    value={draft.projectMeta.durationMinutes}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        projectMeta: { ...draft.projectMeta, durationMinutes: Number(e.target.value) || 5 },
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Number of Performers</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    disabled={isLocked}
                    value={draft.projectMeta.castSize}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        projectMeta: { ...draft.projectMeta, castSize: Number(e.target.value) || 6 },
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Creative Objective</label>
                  <textarea
                    rows={3}
                    disabled={isLocked}
                    value={draft.briefData.objective}
                    onChange={(e) => setDraft({ ...draft, briefData: { ...draft.briefData, objective: e.target.value } })}
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Theme & Key Message</label>
                    <textarea
                      rows={3}
                      disabled={isLocked}
                      value={draft.briefData.coreMessage}
                      onChange={(e) =>
                        setDraft({ ...draft, briefData: { ...draft.briefData, coreMessage: e.target.value } })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase text-[#808080] mb-1">Emotional Arc & Limitations</label>
                    <textarea
                      rows={3}
                      disabled={isLocked}
                      value={draft.briefData.emotionalArc}
                      onChange={(e) =>
                        setDraft({ ...draft, briefData: { ...draft.briefData, emotionalArc: e.target.value } })
                      }
                      className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 02: ARTIST DNA */}
          {draft.currentStage === 2 && (
            <div className="max-w-4xl space-y-6">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4">
                <p className="text-xs font-mono text-[#E60012]">02 — ARTIST & CREATIVE DNA</p>
                <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                  เชื่อมตัวตนและจุดแข็งเข้ากับโปรเจกต์
                </h2>
              </div>

              <label className="flex items-center gap-3 p-4 border border-[#DDDDDD] dark:border-[#333333] cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={draft.briefData.useOwnerDna}
                  onChange={(e) =>
                    setDraft({ ...draft, briefData: { ...draft.briefData, useOwnerDna: e.target.checked } })
                  }
                  className="accent-[#E60012]"
                />
                <span className="text-sm font-medium">
                  ใช้ Creative DNA Profile ของ {profile.displayName} ({profile.role}) เป็นฐานให้ Big Idea Agent
                </span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-[#DDDDDD] dark:border-[#333333] p-6">
                <div>
                  <p className="text-[11px] font-mono text-[#808080] uppercase">Creative Style</p>
                  <p className="text-sm mt-1">{profile.creativeStyle || 'ยังไม่ได้ระบุในหน้า MY DNA'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-mono text-[#808080] uppercase">Skills & Strengths</p>
                  <p className="text-sm mt-1">
                    {[...profile.skills, ...profile.strengths].join(' · ') || 'ยังไม่ได้ระบุในหน้า MY DNA'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 03 & 04: REFERENCE BOARD & INSIGHT ANALYSIS */}
          {(draft.currentStage === 3 || draft.currentStage === 4) && (
            <div className="max-w-5xl space-y-6">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#E60012]">
                    {draft.currentStage === 3 ? '03 — REFERENCE BOARD' : '04 — REFERENCE ANALYSIS'}
                  </p>
                  <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                    เรฟที่เลือกเข้าโปรเจกต์ ({attachedRefs.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, currentStage: 5 })}
                  className="px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  GO TO TRANSFORM ENGINE →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {allReferences.map((refItem) => {
                  const attached = draft.referenceStage.attachedRefIds.includes(refItem.id);
                  return (
                    <div
                      key={refItem.id}
                      className={`border p-4 space-y-3 ${
                        attached
                          ? 'border-2 border-[#E60012]'
                          : 'border-[#DDDDDD] dark:border-[#333333] opacity-75'
                      }`}
                    >
                      <div className="flex gap-4">
                        <img
                          src={refItem.imageUrl}
                          alt={refItem.title}
                          referrerPolicy="no-referrer"
                          className="w-24 h-20 object-cover shrink-0 border border-[#DDDDDD] dark:border-[#333333]"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-[11px] font-mono text-[#808080]">
                            {refItem.category} · {refItem.platform}
                          </p>
                          <h3 className="text-sm font-bold text-[#111111] dark:text-white leading-snug">
                            {refItem.title}
                          </h3>
                          <button
                            type="button"
                            disabled={isLocked}
                            onClick={() => {
                              const nextIds = attached
                                ? draft.referenceStage.attachedRefIds.filter((id) => id !== refItem.id)
                                : [...draft.referenceStage.attachedRefIds, refItem.id];
                              setDraft({
                                ...draft,
                                referenceStage: { ...draft.referenceStage, attachedRefIds: nextIds },
                              });
                            }}
                            className={`text-xs font-semibold uppercase cursor-pointer ${
                              attached ? 'text-[#E60012]' : 'text-[#111111] dark:text-white underline'
                            }`}
                          >
                            {attached ? '✓ ATTACHED IN PROJECT' : '+ ATTACH TO PROJECT'}
                          </button>
                        </div>
                      </div>

                      {draft.currentStage === 4 && (
                        <div className="pt-3 border-t border-[#DDDDDD] dark:border-[#333333] space-y-1.5 text-xs">
                          <p>
                            <strong>Why It Works:</strong> {refItem.aiAnalysis.whyItWorks || 'ยังไม่ได้วิเคราะห์'}
                          </p>
                          <p>
                            <strong>Visual & Lighting:</strong> {refItem.aiAnalysis.visualElements || '-'}
                          </p>
                          <p>
                            <strong>Movement & Staging:</strong> {refItem.aiAnalysis.movementAndStaging || '-'}
                          </p>
                          <p>
                            <strong>Remix Opportunity:</strong> {refItem.aiAnalysis.remixIdeas || '-'}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STAGE 05: CREATIVE TRANSFORMATION ENGINE & 3 BIG IDEAS + HUMAN GATE 01 */}
          {draft.currentStage === 5 && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#E60012]">
                    05 — CREATIVE TRANSFORMATION ENGINE
                  </p>
                  <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                    TRANSFORM REFERENCES TO 3 BIG IDEAS
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={isLocked || workingAgent === 'bigIdea'}
                  onClick={handleRunTransform}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                >
                  {workingAgent === 'bigIdea' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  RUN TRANSFORMATION ENGINE
                </button>
              </div>

              {/* SIGNATURE VISUAL WORKFLOW: FIND -> DECODE -> CONNECT -> TRANSFORM -> CREATE */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                {['FIND', 'DECODE', 'CONNECT', 'TRANSFORM', 'CREATE'].map((word, idx) => (
                  <div
                    key={word}
                    className={`border p-3 text-center ${
                      word === 'TRANSFORM'
                        ? 'border-[#E60012] bg-[#E60012] text-white'
                        : 'border-[#111111] dark:border-[#444444] bg-white dark:bg-[#1C1C1C]'
                    }`}
                  >
                    <span className="text-[10px] font-mono opacity-75">0{idx + 1}</span>
                    <p className="font-display font-bold text-sm tracking-wider">{word}</p>
                  </div>
                ))}
              </div>

              {/* TRANSFORMATION BREAKDOWN */}
              {draft.bigIdeaStage.transformationSteps?.decode && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-[#DDDDDD] dark:bg-[#333333] border border-[#DDDDDD] dark:border-[#333333]">
                  {[
                    { k: 'DECODE', v: draft.bigIdeaStage.transformationSteps.decode },
                    { k: 'EXTRACT', v: draft.bigIdeaStage.transformationSteps.extract },
                    { k: 'CONNECT', v: draft.bigIdeaStage.transformationSteps.connect },
                    { k: 'REIMAGINE', v: draft.bigIdeaStage.transformationSteps.reimagine },
                  ].map((item) => (
                    <div key={item.k} className="bg-white dark:bg-[#1C1C1C] p-4 space-y-1.5">
                      <p className="text-[11px] font-mono text-[#E60012] font-bold">{item.k}</p>
                      <p className="text-xs text-[#333333] dark:text-[#CCCCCC] leading-relaxed">{item.v}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 3 BIG IDEA CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {draft.bigIdeaStage.ideas.map((idea, idx) => {
                  const selected = draft.bigIdeaStage.selectedIdeaIndex === idx;
                  return (
                    <div
                      key={`${idea.tier}-${idx}`}
                      onClick={() =>
                        !isLocked &&
                        setDraft({
                          ...draft,
                          bigIdeaStage: { ...draft.bigIdeaStage, selectedIdeaIndex: idx },
                        })
                      }
                      className={`p-5 border flex flex-col justify-between space-y-4 cursor-pointer transition-colors ${
                        selected
                          ? 'border-2 border-[#E60012] bg-[#F3F3F3] dark:bg-[#1C1C1C]'
                          : 'border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111]'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#E60012] font-bold">
                            {idea.tier}
                          </span>
                          {selected && <Check className="w-4 h-4 text-[#E60012]" />}
                        </div>
                        <h3 className="font-display font-bold text-xl text-[#111111] dark:text-white">
                          {idea.title}
                        </h3>
                        <p className="text-sm font-medium text-[#111111] dark:text-white leading-relaxed">
                          {idea.conceptStatement}
                        </p>
                        <div className="space-y-2 pt-2 border-t border-[#DDDDDD] dark:border-[#333333] text-xs text-[#333333] dark:text-[#AAAAAA]">
                          <p><strong>Rationale:</strong> {idea.creativeRationale}</p>
                          <p><strong>Visual Metaphor:</strong> {idea.visualMetaphor}</p>
                          <p><strong>Ref Connections:</strong> {idea.referenceConnections}</p>
                        </div>
                      </div>
                      <div className="pt-2 text-xs font-mono uppercase">
                        {selected ? '● SELECTED CONCEPT' : 'CLICK TO SELECT'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* HUMAN GATE 01 */}
              <div className="border border-[#111111] dark:border-white p-5 flex flex-wrap items-center justify-between gap-4 bg-[#F3F3F3] dark:bg-[#1C1C1C]">
                <div>
                  <p className="text-[11px] font-mono text-[#E60012] uppercase">HUMAN GATE 01</p>
                  <p className="text-sm font-bold">
                    ยืนยันเลือก Big Idea เพื่อส่งต่อให้ Show Design Agent ออกแบบการแสดง
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isLocked || draft.bigIdeaStage.selectedIdeaIndex < 0}
                  onClick={async () => {
                    const next: ShowProject = {
                      ...draft,
                      currentStage: 6,
                      humanGates: { ...draft.humanGates, gate1BigIdeaApproved: true },
                    };
                    await persist(next);
                    setStatus('bigIdea', 'Completed');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                >
                  APPROVE BIG IDEA
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 06: SHOW DESIGN (MAGAZINE CONCEPT BOOK + TIMELINE + 2D BLOCKING) */}
          {draft.currentStage === 6 && (
            <div className="max-w-5xl space-y-10">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#E60012]">06 — SHOW DESIGN · CREATIVE CONCEPT BOOK</p>
                  <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                    {draft.title}
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={isLocked || workingAgent === 'showDesign'}
                  onClick={handleRunShowDesign}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                >
                  {workingAgent === 'showDesign' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  GENERATE SHOW DESIGN
                </button>
              </div>

              {/* HORIZONTAL BLACK & RED SHOW TIMELINE */}
              {draft.developmentStage.acts.length > 0 && (
                <section className="space-y-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-[#808080]">
                    SHOW TIMELINE & STRUCTURE
                  </p>
                  <div className="relative pt-4">
                    <div className="hidden md:block absolute top-6 left-0 right-0 h-0.5 bg-[#111111] dark:bg-white" />
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                      {draft.developmentStage.acts.map((act) => (
                        <div key={act.actNumber} className="space-y-2">
                          <div className="w-4 h-4 bg-[#E60012] border-2 border-white dark:border-[#111111]" />
                          <div className="border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] p-4 space-y-1.5">
                            <p className="text-[11px] font-mono text-[#E60012] tabular-nums">
                              {act.phase.toUpperCase()} · {act.durationShare}
                            </p>
                            <h3 className="font-bold text-sm">{act.name}</h3>
                            <p className="text-xs text-[#333333] dark:text-[#AAAAAA]">{act.keyAction}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* EDITORIAL MAGAZINE CONCEPT GRID */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#DDDDDD] dark:bg-[#333333] border border-[#DDDDDD] dark:border-[#333333]">
                {[
                  { label: 'Show Concept', val: draft.showDesignStage.directions.showConcept },
                  { label: 'Storytelling', val: draft.showDesignStage.directions.storytelling },
                  { label: 'Mood & Tone', val: draft.showDesignStage.directions.moodAndTone },
                  { label: 'Signature Moment', val: draft.showDesignStage.directions.signatureMoment },
                  { label: 'Music Direction', val: draft.showDesignStage.directions.musicDirection },
                  { label: 'Choreography Direction', val: draft.showDesignStage.directions.choreographyDirection },
                  { label: 'Stage & Lighting Direction', val: `${draft.showDesignStage.directions.stageDirection} / ${draft.showDesignStage.directions.lightingDirection}` },
                  { label: 'Costume & Visual Multimedia', val: `${draft.showDesignStage.directions.costumeDirection} / ${draft.showDesignStage.directions.visualMultimediaDirection}` },
                ].map((block) => (
                  <div key={block.label} className="bg-white dark:bg-[#1C1C1C] p-5 space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#E60012]">{block.label}</p>
                    <p className="text-sm text-[#111111] dark:text-white leading-relaxed">{block.val || '-'}</p>
                  </div>
                ))}
              </section>

              {/* CUE SHEET + 2D STAGE BLOCKING */}
              {draft.showDesignStage.cues.length > 0 && (
                <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  <div className="xl:col-span-7 border border-[#DDDDDD] dark:border-[#333333] divide-y divide-[#DDDDDD] dark:divide-[#333333]">
                    {draft.showDesignStage.cues.map((cue, idx) => (
                      <button
                        key={cue.cueNumber}
                        type="button"
                        onClick={() => setSelectedCueIdx(idx)}
                        className={`w-full text-left p-4 transition-colors cursor-pointer ${
                          selectedCueIdx === idx
                            ? 'bg-[#F3F3F3] dark:bg-[#1C1C1C] border-l-2 border-[#E60012]'
                            : 'bg-white dark:bg-[#111111]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono mb-1">
                          <span className="font-bold text-[#E60012]">{cue.cueNumber} · {cue.timecode}</span>
                          <span className="text-[#808080]">{cue.actName}</span>
                        </div>
                        <p className="text-sm font-medium text-[#111111] dark:text-white">{cue.actionAndBlocking}</p>
                        <p className="text-xs text-[#808080] mt-1">
                          Light: {cue.lightingAndVisual} · Sound: {cue.soundAndMusic}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div className="xl:col-span-5">
                    <StageBlockingCanvas cue={activeCue} venueType={draft.projectMeta.venueType} />
                  </div>
                </section>
              )}

              {/* HUMAN GATE 02 */}
              <div className="border border-[#111111] dark:border-white p-5 flex flex-wrap items-center justify-between gap-4 bg-[#F3F3F3] dark:bg-[#1C1C1C]">
                <div>
                  <p className="text-[11px] font-mono text-[#E60012] uppercase">HUMAN GATE 02</p>
                  <p className="text-sm font-bold">อนุมัติ Show Design เพื่อเข้าสู่ขั้นตอนจัดทำ Master Production Plan</p>
                </div>
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={async () => {
                    const next: ShowProject = {
                      ...draft,
                      currentStage: 7,
                      humanGates: { ...draft.humanGates, gate2ShowDesignApproved: true },
                    };
                    await persist(next);
                    setStatus('showDesign', 'Completed');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  APPROVE SHOW DESIGN
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 07: PRODUCTION PLAN */}
          {draft.currentStage === 7 && (
            <div className="max-w-5xl space-y-8">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#E60012]">07 — MASTER PRODUCTION PLAN</p>
                  <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                    แผนผลิต อุปกรณ์ งบประมาณ (ประมาณการ) และตารางซ้อม
                  </h2>
                </div>
                <button
                  type="button"
                  disabled={isLocked || workingAgent === 'production'}
                  onClick={handleRunProduction}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-40 cursor-pointer"
                >
                  {workingAgent === 'production' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  GENERATE PRODUCTION PLAN
                </button>
              </div>

              <div className="border border-[#DDDDDD] dark:border-[#333333] p-5 space-y-2">
                <p className="text-[11px] font-mono uppercase text-[#808080]">FEASIBILITY & PRODUCTION NOTES</p>
                <p className="text-sm leading-relaxed">{draft.productionPlan.feasibilityNotes || 'กด Generate Production Plan เพื่อสร้างแผนผลิต'}</p>
              </div>

              {/* EDITABLE BUDGET TABLE */}
              {draft.productionPlan.budgetItems.length > 0 && (
                <div className="border border-[#DDDDDD] dark:border-[#333333] overflow-x-auto">
                  <div className="px-4 py-3 bg-[#F3F3F3] dark:bg-[#1C1C1C] border-b border-[#DDDDDD] dark:border-[#333333] flex items-center justify-between">
                    <span className="text-xs font-mono uppercase">ESTIMATED BUDGET (แก้ไขตัวเลขได้ — ไม่ใช่ราคาจริงจากผู้ขาย)</span>
                    <span className="font-mono font-bold text-sm text-[#E60012] tabular-nums">
                      TOTAL: {totalBudget.toLocaleString()} THB
                    </span>
                  </div>
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-[#DDDDDD] dark:border-[#333333] text-[11px] font-mono uppercase text-[#808080]">
                      <tr>
                        <th className="px-4 py-2.5">Category</th>
                        <th className="px-4 py-2.5">Item</th>
                        <th className="px-4 py-2.5 text-right">Estimate (THB)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDDDDD] dark:divide-[#333333]">
                      {draft.productionPlan.budgetItems.map((row, idx) => (
                        <tr key={`${row.category}-${idx}`}>
                          <td className="px-4 py-2.5 font-mono text-xs">{row.category}</td>
                          <td className="px-4 py-2.5">
                            <p className="font-medium">{row.item}</p>
                            <p className="text-xs text-[#808080]">{row.notes}</p>
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums">
                            <input
                              type="number"
                              disabled={isLocked}
                              value={row.estimatedCostThb}
                              onChange={(e) => {
                                const updated = [...draft.productionPlan.budgetItems];
                                updated[idx] = { ...row, estimatedCostThb: Number(e.target.value) || 0 };
                                setDraft({
                                  ...draft,
                                  productionPlan: { ...draft.productionPlan, budgetItems: updated },
                                });
                              }}
                              className="w-28 text-right px-2 py-1 border border-[#DDDDDD] dark:border-[#333333] bg-transparent font-mono text-xs"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-[#DDDDDD] dark:border-[#333333] p-5 space-y-2">
                  <p className="text-xs font-mono uppercase text-[#E60012]">EQUIPMENT LIST</p>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {draft.productionPlan.equipmentList.map((eq, i) => (
                      <li key={i}>{eq}</li>
                    ))}
                  </ul>
                </div>
                <div className="border border-[#DDDDDD] dark:border-[#333333] p-5 space-y-2">
                  <p className="text-xs font-mono uppercase text-[#E60012]">SAFETY & RISK MITIGATION</p>
                  <p className="text-sm leading-relaxed">{draft.productionPlan.safetyAndRisks || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 08: HUMAN GATE 03 FINAL APPROVAL & EXPORT */}
          {draft.currentStage === 8 && (
            <div className="max-w-4xl space-y-8">
              <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4">
                <p className="text-xs font-mono text-[#E60012]">08 — HUMAN GATE 03 · FINAL APPROVAL & EXPORT</p>
                <h2 className="font-display font-bold text-3xl text-[#111111] dark:text-white mt-1">
                  ตรวจสอบ อนุมัติ และส่งออกผลงานการแสดง
                </h2>
              </div>

              <div className="border border-[#DDDDDD] dark:border-[#333333] p-6 space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">
                    Reviewer / Mentor Email (อาจารย์หรือผู้กำกับร่วมตรวจสอบ — ไม่บังคับ)
                  </label>
                  <input
                    type="email"
                    disabled={isLocked}
                    value={draft.reviewerEmail}
                    onChange={(e) => setDraft({ ...draft, reviewerEmail: e.target.value })}
                    placeholder="mentor@university.ac.th"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1">
                    Human Director Sign-Off Notes
                  </label>
                  <textarea
                    rows={3}
                    disabled={isLocked}
                    value={draft.approvalNotes}
                    onChange={(e) => setDraft({ ...draft, approvalNotes: e.target.value })}
                    placeholder="บันทึกผลการตรวจและข้อเสนอแนะก่อนอนุมัติเป็น Original Creative Show..."
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm"
                  />
                </div>

                {!isLocked ? (
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        persist({
                          ...draft,
                          approvalStatus: 'approved',
                          approvedBy: profile.displayName,
                          humanGates: { ...draft.humanGates, gate3FinalApproved: true },
                        })
                      }
                      className="px-6 py-3 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      APPROVE ORIGINAL CREATIVE SHOW
                    </button>
                    <button
                      type="button"
                      onClick={() => persist({ ...draft, approvalStatus: 'revision_requested' })}
                      className="px-5 py-3 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      REQUEST REVISION
                    </button>
                  </div>
                ) : (
                  <div className="p-4 border border-[#111111] dark:border-white bg-[#F3F3F3] dark:bg-[#1C1C1C]">
                    <p className="text-xs font-mono text-[#E60012] uppercase">APPROVED ORIGINAL CREATIVE SHOW</p>
                    <p className="text-sm font-bold mt-1">
                      อนุมัติโดย: {draft.approvedBy || profile.displayName} (เอกสารถูกล็อกเป็นฉบับสมบูรณ์แล้ว)
                    </p>
                  </div>
                )}
              </div>

              {/* EXPORT DOCUMENTS */}
              <div className="border border-[#DDDDDD] dark:border-[#333333] p-6 space-y-4 no-print">
                <p className="text-xs font-mono uppercase tracking-widest text-[#808080]">
                  FINAL OUTPUT & EXPORT DOCUMENTS
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    PRINT / SAVE PDF
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(
                        `${draft.title.toLowerCase().replace(/\s+/g, '-')}-show-concept.md`,
                        generateProjectMarkdown(draft),
                        'text/markdown;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    EXPORT MARKDOWN (.MD)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(
                        `${draft.title.toLowerCase().replace(/\s+/g, '-')}-production.json`,
                        JSON.stringify(draft, null, 2),
                        'application/json;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    EXPORT JSON
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* RIGHT PANEL — CHANGKID AI (Signature Black #111111 with White Text, ~340px) */}
        <aside
          className={`${rightOpen ? 'lg:w-[340px]' : 'lg:hidden'} ${
            mobilePanel === 'chat' ? 'flex' : 'hidden lg:flex'
          } shrink-0 bg-[#111111] text-white border-l border-[#333333] flex-col justify-between no-print`}
        >
          <div className="p-4 border-b border-[#333333] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm tracking-wide">
                CHANGKID AI<span className="text-[#E60012]">.</span>
              </span>
              <span className="text-[10px] font-mono text-[#AAAAAA]">7 SPECIALIZED AGENTS</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SEVEN_AGENTS.map((ag) => {
                const selected = activeAgent === ag.id;
                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() => setActiveAgent(ag.id)}
                    className={`px-2.5 py-1.5 text-left text-[11px] border transition-colors flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'border-[#E60012] bg-[#1C1C1C] text-white'
                        : 'border-[#333333] text-[#AAAAAA] hover:text-white'
                    }`}
                  >
                    <span className="truncate">{ag.name}</span>
                    {selected && <span className="w-1.5 h-1.5 bg-[#E60012] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[480px] lg:max-h-none">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`p-3.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#292929] text-white ml-6 border border-[#333333]'
                    : 'bg-[#1C1C1C] text-[#EAEAEA] mr-4 border border-[#333333]'
                }`}
              >
                <p className="text-[10px] font-mono uppercase text-[#E60012] mb-1">
                  {msg.agent}
                </p>
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[#333333] space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {['ทำโชว์นี้ให้ไทยมากขึ้น', 'สรุปเป็น Pitch Deck', 'ลดงบการผลิต'].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => setChatInput(quick)}
                  className="text-[10px] px-2 py-1 border border-[#333333] text-[#AAAAAA] hover:text-white cursor-pointer"
                >
                  {quick}
                </button>
              ))}
            </div>
            <form onSubmit={handleSendChat} className="flex bg-white text-[#111111]">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="สั่งการ AI Agent..."
                className="flex-1 px-3 py-2.5 text-xs bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                disabled={isChatLoading || !chatInput.trim()}
                className="px-4 bg-[#E60012] text-white text-xs font-semibold uppercase flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                {isChatLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
};
