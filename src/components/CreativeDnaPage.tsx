import React, { useState } from 'react';
import { Check, Loader2, Sparkles } from 'lucide-react';
import { CREATIVE_ROLES, PERFORMANCE_SKILLS } from '../lib/constants';
import type { CreativeProfile, CreativeRole, DnaReport } from '../types/changkid';

interface CreativeDnaPageProps {
  profile: CreativeProfile;
  onSaveProfile: (updated: CreativeProfile) => Promise<void>;
  isSaving: boolean;
}

export const CreativeDnaPage: React.FC<CreativeDnaPageProps> = ({
  profile,
  onSaveProfile,
  isSaving,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<CreativeProfile>(profile);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const toggleSkill = (skill: string) => {
    setDraft((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill].slice(0, 12),
    }));
  };

  const handleRunDnaAgent = async () => {
    if (!draft.consentAiAnalysis) {
      setErrorMsg('กรุณาเปิดความยินยอม "ยินยอมให้นำข้อมูลไปวิเคราะห์ด้วย AI" ในขั้นตอนที่ 4 ก่อนเรียก DNA Agent');
      return;
    }
    setErrorMsg('');
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/agents/dna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'DNA Agent error');

      const nextProfile: CreativeProfile = {
        ...draft,
        dnaReport: data as DnaReport,
      };
      setDraft(nextProfile);
      await onSaveProfile(nextProfile);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถวิเคราะห์ Creative DNA ได้');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const steps = [
    { num: 1 as const, code: '01', title: 'WHO YOU ARE', th: 'ข้อมูลพื้นฐานและบทบาท' },
    { num: 2 as const, code: '02', title: 'WHAT YOU LOVE', th: 'รสนิยมและตัวตน 3 คำ' },
    { num: 3 as const, code: '03', title: 'WHAT YOU CAN DO', th: 'ทักษะการแสดงและจุดแข็ง' },
    { num: 4 as const, code: '04', title: 'YOUR CREATIVE DIRECTION', th: 'โชว์ในฝันและความยินยอม' },
  ];

  const reportFields: { label: string; key: keyof DnaReport }[] = [
    { label: 'Creative Identity', key: 'creativeIdentity' },
    { label: 'Creative Personality', key: 'creativePersonality' },
    { label: 'Creative Style', key: 'creativeStyle' },
    { label: 'Performance DNA', key: 'performanceDna' },
    { label: 'Visual DNA', key: 'visualDna' },
    { label: 'Creative Strengths', key: 'creativeStrengths' },
    { label: 'Creative Interests', key: 'creativeInterests' },
    { label: 'Creative Potential', key: 'creativePotential' },
    { label: 'Recommended Reference Direction', key: 'recommendedReferenceDirection' },
  ];

  const hasReport = Boolean(draft.dnaReport?.creativeIdentity);

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 space-y-12">
      {/* HEADER */}
      <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E60012] mb-2">
            AGENT 02 · CREATIVE DNA PROFILE
          </p>
          <h1 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#111111] dark:text-white">
            MY CREATIVE DNA
          </h1>
          <p className="text-sm text-[#333333] dark:text-[#AAAAAA] mt-2 max-w-2xl">
            ช่วยให้ AI เข้าใจรสนิยม ทักษะ และลายเซ็นสร้างสรรค์ของคุณ เพื่อปรับการค้นหา Reference และแนวคิดโชว์ให้ตรงตัวตน
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSaveProfile(draft)}
            disabled={isSaving}
            className="px-5 py-2.5 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-[#111111] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSaving ? 'SAVING...' : 'SAVE PROFILE'}
          </button>
          <button
            type="button"
            onClick={handleRunDnaAgent}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            GENERATE AI DNA REPORT
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="border border-[#E60012] bg-[#E60012]/5 px-4 py-3 text-sm text-[#E60012]">
          {errorMsg}
        </div>
      )}

      {/* 4-STEP PROGRESS BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DDDDDD] dark:bg-[#333333] border border-[#DDDDDD] dark:border-[#333333]">
        {steps.map((s) => {
          const active = step === s.num;
          return (
            <button
              key={s.code}
              type="button"
              onClick={() => setStep(s.num)}
              className={`text-left p-5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'bg-white dark:bg-[#1C1C1C] text-[#111111] dark:text-white hover:bg-[#F3F3F3] dark:hover:bg-[#292929]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`font-mono text-lg font-bold ${active ? 'text-[#E60012]' : 'text-[#808080]'}`}>
                  {s.code}
                </span>
                {active && <span className="w-2 h-2 bg-[#E60012]" />}
              </div>
              <p className="font-display font-bold text-sm tracking-wide">{s.title}</p>
              <p className={`text-xs mt-0.5 ${active ? 'text-white/75 dark:text-[#333333]' : 'text-[#808080]'}`}>
                {s.th}
              </p>
            </button>
          );
        })}
      </div>

      {/* FORM PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] p-6 md:p-8 space-y-6">
          {step === 1 && (
            <>
              <h2 className="font-display font-bold text-xl text-[#111111] dark:text-white">
                01 — WHO YOU ARE (ข้อมูลพื้นฐาน)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    ชื่อ-นามสกุล *
                  </label>
                  <input
                    type="text"
                    value={draft.displayName}
                    onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:border-[#111111] dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    ชื่อเล่น / ชื่อในวงการ
                  </label>
                  <input
                    type="text"
                    value={draft.stageName}
                    onChange={(e) => setDraft({ ...draft, stageName: e.target.value })}
                    placeholder="เช่น EAKA / Kanya"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:border-[#111111] dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    สังกัด / ค่าย / สถาบัน / ทีม
                  </label>
                  <input
                    type="text"
                    value={draft.studioName}
                    onChange={(e) => setDraft({ ...draft, studioName: e.target.value })}
                    placeholder="เช่น คณะศิลปกรรมศาสตร์ / Studio X"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:border-[#111111] dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    การศึกษา / อาชีพปัจจุบัน
                  </label>
                  <input
                    type="text"
                    value={draft.educationOrCareer}
                    onChange={(e) => setDraft({ ...draft, educationOrCareer: e.target.value })}
                    placeholder="เช่น นักศึกษาปี 3 / Show Director"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:border-[#111111] dark:focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#808080] mb-2">
                  บทบาทผู้ใช้งาน (Creative Role)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CREATIVE_ROLES.map((item) => {
                    const selected = draft.role === item.role;
                    return (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => setDraft({ ...draft, role: item.role as CreativeRole })}
                        className={`text-left p-3.5 border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#E60012] bg-[#E60012]/5'
                            : 'border-[#DDDDDD] dark:border-[#333333] hover:border-[#111111]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#111111] dark:text-white">{item.role}</span>
                          {selected && <Check className="w-4 h-4 text-[#E60012]" />}
                        </div>
                        <p className="text-[11px] text-[#808080] mt-0.5">{item.subtitle} · {item.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-display font-bold text-xl text-[#111111] dark:text-white">
                02 — WHAT YOU LOVE (ความชอบและตัวตน)
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    แนวเพลงที่ชอบ
                  </label>
                  <input
                    type="text"
                    value={draft.favoriteGenres}
                    onChange={(e) => setDraft({ ...draft, favoriteGenres: e.target.value })}
                    placeholder="เช่น Synth Pop, Thai Contemporary, Neo-Soul, Electronic"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    ศิลปินหรือผู้กำกับโชว์ต้นแบบ
                  </label>
                  <input
                    type="text"
                    value={draft.idolArtists}
                    onChange={(e) => setDraft({ ...draft, idolArtists: e.target.value })}
                    placeholder="เช่น Pichet Klunchun, Es Devlin, Blackpink Coachella"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    นิยามตัวเอง 3 คำ
                  </label>
                  <input
                    type="text"
                    value={draft.threeWords}
                    onChange={(e) => setDraft({ ...draft, threeWords: e.target.value })}
                    placeholder="เช่น Minimal, Kinetic, Fearless"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                    แนวงานสร้างสรรค์และสไตล์ที่ชื่นชอบ
                  </label>
                  <textarea
                    rows={3}
                    value={draft.creativeStyle}
                    onChange={(e) => setDraft({ ...draft, creativeStyle: e.target.value })}
                    placeholder="อธิบายภาพรวมรสนิยม เช่น ชอบความคอนทราสต์ขาวดำ ใช้แสงเล่าเรื่องมากกว่าพร็อพเยอะๆ"
                    className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-display font-bold text-xl text-[#111111] dark:text-white">
                03 — WHAT YOU CAN DO (ทักษะและความเชี่ยวชาญ)
              </h2>
              <div>
                <p className="text-xs text-[#808080] mb-3">เลือกทักษะที่ถนัดหรือกำลังพัฒนา</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PERFORMANCE_SKILLS.map((skill) => {
                    const active = draft.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-2.5 text-xs font-medium border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#E60012] bg-[#E60012] text-white'
                            : 'border-[#DDDDDD] dark:border-[#333333] text-[#111111] dark:text-white hover:border-[#111111]'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                  จุดแข็งสำคัญ (คั่นด้วยเครื่องหมายจุลภาค ,)
                </label>
                <input
                  type="text"
                  value={draft.strengths.join(', ')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      strengths: e.target.value.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
                    })
                  }
                  placeholder="เช่น Storytelling, Timing Precision, Thai-Modern Fusion"
                  className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="font-display font-bold text-xl text-[#111111] dark:text-white">
                04 — YOUR CREATIVE DIRECTION & CONSENT
              </h2>
              <div>
                <label className="block text-xs font-mono uppercase text-[#808080] mb-1.5">
                  โชว์ในฝันที่อยากสร้างให้เกิดขึ้นจริง
                </label>
                <textarea
                  rows={4}
                  value={draft.dreamShow}
                  onChange={(e) => setDraft({ ...draft, dreamShow: e.target.value })}
                  placeholder="เช่น โชว์คอนเสิร์ตเดี่ยวที่ผสานนาฏศิลป์ร่วมสมัยกับ Projection Mapping 360 องศา"
                  className="w-full px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="border-t border-[#DDDDDD] dark:border-[#333333] pt-5 space-y-3">
                <p className="text-xs font-mono uppercase text-[#808080]">
                  PRIVACY & AI CONSENT (สามารถแก้ไขหรือถอนความยินยอมได้ตลอดเวลา)
                </p>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.consentAiAnalysis}
                    onChange={(e) => setDraft({ ...draft, consentAiAnalysis: e.target.checked })}
                    className="mt-1 accent-[#E60012]"
                  />
                  <span className="text-sm text-[#333333] dark:text-[#CCCCCC]">
                    ยินยอมให้ DNA Agent นำข้อมูล Creative Profile นี้ไปวิเคราะห์เพื่อปรับแต่งการแนะนำ Reference และ Show Concept (ไม่ส่งข้อมูลติดต่อส่วนตัวให้ AI)
                  </span>
                </label>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.consentCommunity}
                    onChange={(e) => setDraft({ ...draft, consentCommunity: e.target.checked })}
                    className="mt-1 accent-[#E60012]"
                  />
                  <span className="text-sm text-[#333333] dark:text-[#CCCCCC]">
                    ยินยอมให้เผยแพร่เฉพาะผลงานหรือ Reference ที่เลือกตั้งค่าเป็น Public ในพื้นที่ Community
                  </span>
                </label>
              </div>
            </>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#DDDDDD] dark:border-[#333333]">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
              className="px-4 py-2 text-xs font-semibold border border-[#DDDDDD] dark:border-[#333333] disabled:opacity-30 cursor-pointer"
            >
              ← PREVIOUS
            </button>
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
                className="px-5 py-2 text-xs font-semibold bg-[#111111] dark:bg-white text-white dark:text-[#111111] cursor-pointer"
              >
                NEXT STEP →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRunDnaAgent}
                disabled={isAnalyzing}
                className="px-5 py-2 text-xs font-semibold bg-[#E60012] text-white cursor-pointer"
              >
                {isAnalyzing ? 'ANALYZING DNA...' : 'SAVE & ANALYZE MY DNA'}
              </button>
            )}
          </div>
        </div>

        {/* AI DNA REPORT OUTPUT */}
        <div className="lg:col-span-5 border border-[#111111] dark:border-[#333333] bg-[#F3F3F3] dark:bg-[#1C1C1C] p-6 md:p-8 space-y-5">
          <div className="border-b border-[#DDDDDD] dark:border-[#333333] pb-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E60012]">
              AI-SUGGESTED CREATIVE DNA REPORT
            </p>
            <h3 className="font-display font-bold text-xl text-[#111111] dark:text-white mt-1">
              {draft.displayName || 'Creator'} {draft.stageName ? `(${draft.stageName})` : ''}
            </h3>
            <p className="text-xs text-[#808080] mt-1">
              หมายเหตุ: รายงานนี้เป็นข้อเสนอแนะเชิงสร้างสรรค์จาก DNA Agent โดยแยกจากข้อเท็จจริงที่คุณกรอก
            </p>
          </div>

          {!hasReport ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-[#333333] dark:text-[#AAAAAA]">
                กรอกข้อมูล 4 ขั้นตอนให้ครบ แล้วกด <strong className="text-[#E60012]">GENERATE AI DNA REPORT</strong> เพื่อให้ AI สังเคราะห์ตัวตนและทิศทาง Reference ที่เหมาะกับคุณ
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reportFields.map((f) => (
                <div key={f.key} className="border-b border-[#DDDDDD] dark:border-[#333333] pb-3 last:border-b-0">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#808080] mb-1">
                    {f.label}
                  </p>
                  <p className="text-sm text-[#111111] dark:text-white leading-relaxed">
                    {draft.dnaReport[f.key] || '-'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
