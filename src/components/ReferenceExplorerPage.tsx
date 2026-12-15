import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  FolderPlus,
  Heart,
  Loader2,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { EAKA_STAGE_IMAGES, REFERENCE_CATEGORIES } from '../lib/constants';
import type { ReferenceItem, SearchRefResult, VisibilityLevel } from '../types/changkid';

interface ReferenceExplorerPageProps {
  mode: 'explore' | 'collection' | 'community';
  references: ReferenceItem[];
  currentUid: string | null;
  dnaSummary: string;
  onSaveReference: (refData: Omit<ReferenceItem, 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateReference: (refItem: ReferenceItem) => Promise<void>;
  onDeleteReference: (refId: string) => Promise<void>;
  onLikeReference: (refItem: ReferenceItem) => Promise<void>;
  onTransformSelected: (selectedRefs: ReferenceItem[]) => Promise<void>;
  onAddRefToActiveProject: (refId: string) => Promise<void>;
}

export const ReferenceExplorerPage: React.FC<ReferenceExplorerPageProps> = ({
  mode,
  references,
  currentUid,
  dnaSummary,
  onSaveReference,
  onUpdateReference,
  onDeleteReference,
  onLikeReference,
  onTransformSelected,
  onAddRefToActiveProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedFolder, setSelectedFolder] = useState('All Folders');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareMode, setCompareMode] = useState(false);

  // Live Google Search Grounding state
  const [groundedResults, setGroundedResults] = useState<SearchRefResult[]>([]);
  const [searchSummary, setSearchSummary] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Add URL Reference Modal
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRefTitle, setNewRefTitle] = useState('');
  const [newRefUrl, setNewRefUrl] = useState('');
  const [newRefCategory, setNewRefCategory] = useState('Stage Design');
  const [newRefPlatform, setNewRefPlatform] = useState('YouTube');
  const [newRefFolder, setNewRefFolder] = useState('General Inspiration');
  const [newRefNotes, setNewRefNotes] = useState('');
  const [newRefVisibility, setNewRefVisibility] = useState<VisibilityLevel>('private');
  const [newRefImage, setNewRefImage] = useState(EAKA_STAGE_IMAGES.thaiFuturePop);

  const folders = useMemo(() => {
    const set = new Set<string>(['All Folders']);
    references.forEach((r) => {
      if (r.folder) set.add(r.folder);
    });
    return Array.from(set);
  }, [references]);

  const filteredRefs = useMemo(() => {
    return references.filter((r) => {
      if (mode === 'collection' && currentUid && r.ownerId !== currentUid && !r.isDemo) {
        return false;
      }
      if (mode === 'community' && r.visibility !== 'public') {
        return false;
      }
      if (selectedCategory !== 'All Categories' && r.category !== selectedCategory) {
        return false;
      }
      if (mode === 'collection' && selectedFolder !== 'All Folders' && r.folder !== selectedFolder) {
        return false;
      }
      if (searchQuery.trim() && mode !== 'explore') {
        const q = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.moodNotes.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [references, mode, currentUid, selectedCategory, selectedFolder, searchQuery]);

  const selectedRefs = useMemo(
    () => references.filter((r) => selectedIds.includes(r.id)),
    [references, selectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setErrorMsg('');
    setIsSearching(true);
    try {
      const res = await fetch('/api/agents/search-refs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery.trim(),
          category: selectedCategory === 'All Categories' ? '' : selectedCategory,
          dnaSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setGroundedResults(data.results || []);
      setSearchSummary(data.summary || '');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ไม่สามารถค้นหาได้ในขณะนี้');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAnalyzeReference = async (item: ReferenceItem) => {
    setErrorMsg('');
    setAnalyzingId(item.id);
    try {
      const res = await fetch('/api/agents/analyze-reference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          category: item.category,
          platform: item.platform,
          sourceUrl: item.sourceUrl,
          moodNotes: item.moodNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      await onUpdateReference({
        ...item,
        tags: Array.isArray(data.suggestedTags) && data.suggestedTags.length > 0 ? data.suggestedTags.slice(0, 8) : item.tags,
        aiAnalysis: {
          whyItWorks: data.whyItWorks || '',
          visualElements: data.visualElements || '',
          movementAndStaging: data.movementAndStaging || '',
          soundAndPacing: data.soundAndPacing || '',
          remixIdeas: data.remixIdeas || '',
        },
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Insight Agent ไม่สามารถวิเคราะห์ได้');
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleSaveGroundedResult = async (resItem: SearchRefResult) => {
    const id = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await onSaveReference({
      id,
      ownerId: currentUid || 'demo',
      authorName: resItem.sourceName || 'Web Source',
      authorRole: 'Creative Show',
      title: resItem.title,
      category: resItem.category || 'Stage Design',
      platform: resItem.platform,
      sourceUrl: resItem.url,
      imageUrl: EAKA_STAGE_IMAGES.scrimProjection,
      folder: 'Search Grounded',
      moodNotes: resItem.creativeInsight,
      tags: resItem.keywords.slice(0, 8),
      visibility: 'private',
      likesCount: 0,
      aiAnalysis: {
        whyItWorks: '',
        visualElements: '',
        movementAndStaging: '',
        soundAndPacing: '',
        remixIdeas: '',
      },
    });
  };

  const handleCreateCustomRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRefTitle.trim()) return;
    const id = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await onSaveReference({
      id,
      ownerId: currentUid || 'demo',
      authorName: 'Creator Studio',
      authorRole: 'Creative Show',
      title: newRefTitle.trim(),
      category: newRefCategory,
      platform: newRefPlatform,
      sourceUrl: newRefUrl.trim(),
      imageUrl: newRefImage,
      folder: newRefFolder.trim() || 'General Inspiration',
      moodNotes: newRefNotes.trim(),
      tags: [newRefCategory, newRefPlatform],
      visibility: newRefVisibility,
      likesCount: 0,
      aiAnalysis: {
        whyItWorks: '',
        visualElements: '',
        movementAndStaging: '',
        soundAndPacing: '',
        remixIdeas: '',
      },
    });
    setNewRefTitle('');
    setNewRefUrl('');
    setNewRefNotes('');
    setShowAddForm(false);
  };

  const headerConfig = {
    explore: {
      kicker: 'AGENT 03 · GOOGLE SEARCH GROUNDED DISCOVERY',
      title: 'EXPLORE REFERENCES',
      sub: 'ค้นหา Reference การแสดงด้วยภาษาธรรมชาติ พร้อมแกะสูตรและส่งเข้า Creative Transformation Engine',
    },
    collection: {
      kicker: 'PERSONAL CREATIVE ACCUMULATION',
      title: 'MY COLLECTION',
      sub: 'คลังต้นทุนทางความคิดส่วนตัว จัดหมวดหมู่ เปรียบเทียบ และต่อยอดเป็นโชว์จริง',
    },
    community: {
      kicker: 'CREATIVE REFERENCE EXCHANGE',
      title: 'COMMUNITY',
      sub: 'พื้นที่แลกเปลี่ยนแรงบันดาลใจระหว่างอาจารย์ นักศึกษา Choreographer และ Show Director',
    },
  }[mode];

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 space-y-8 pb-28">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DDDDDD] dark:border-[#333333] pb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#E60012] mb-2">
            {headerConfig.kicker}
          </p>
          <h1 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#111111] dark:text-white">
            {headerConfig.title}
          </h1>
          <p className="text-sm text-[#333333] dark:text-[#AAAAAA] mt-2">{headerConfig.sub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {selectedIds.length >= 2 && (
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className="px-4 py-2.5 border border-[#111111] dark:border-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              {compareMode ? 'CLOSE COMPARE' : `COMPARE (${selectedIds.length})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-[#E60012] hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            ADD REFERENCE URL
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="border border-[#E60012] bg-[#E60012]/5 px-4 py-3 text-sm text-[#E60012]">
          {errorMsg}
        </div>
      )}

      {/* SEARCH & CATEGORY FILTER */}
      <div className="space-y-4">
        <form onSubmit={handleLiveSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#808080] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                mode === 'explore'
                  ? 'เช่น หาเรฟโชว์ลูกทุ่งผสม K-Pop / Opening Concert ที่ใช้ AI Visual / การใช้แสงกับเงาบนเวที'
                  : 'ค้นหาในคลังของคุณตามชื่อ แท็ก หรือบันทึก...'
              }
              className="w-full pl-11 pr-4 py-3 border border-[#111111] dark:border-[#444444] bg-white dark:bg-[#1C1C1C] text-sm focus:outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-3 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#1C1C1C] text-xs font-medium"
          >
            {REFERENCE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {mode === 'explore' && (
            <button
              type="submit"
              disabled={isSearching || !searchQuery.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              LIVE SEARCH
            </button>
          )}
        </form>

        {mode === 'collection' && (
          <div className="flex flex-wrap items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#808080]" />
            {folders.map((folder) => (
              <button
                key={folder}
                type="button"
                onClick={() => setSelectedFolder(folder)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  selectedFolder === folder
                    ? 'border-[#E60012] bg-[#E60012] text-white'
                    : 'border-[#DDDDDD] dark:border-[#333333] text-[#333333] dark:text-[#AAAAAA]'
                }`}
              >
                {folder}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ADD CUSTOM REFERENCE FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustomRef}
          className="border border-[#111111] dark:border-white bg-[#F3F3F3] dark:bg-[#1C1C1C] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#111111] dark:text-white">
              ADD REFERENCE TO COLLECTION
            </h2>
            <button type="button" onClick={() => setShowAddForm(false)} className="cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={newRefTitle}
              onChange={(e) => setNewRefTitle(e.target.value)}
              placeholder="ชื่อ Reference *"
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            />
            <input
              type="url"
              value={newRefUrl}
              onChange={(e) => setNewRefUrl(e.target.value)}
              placeholder="Original URL (YouTube, Pinterest, Vimeo...)"
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            />
            <select
              value={newRefCategory}
              onChange={(e) => setNewRefCategory(e.target.value)}
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            >
              {REFERENCE_CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={newRefPlatform}
              onChange={(e) => setNewRefPlatform(e.target.value)}
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            >
              {['YouTube', 'Pinterest', 'TikTok', 'Instagram', 'Vimeo', 'Studio Archive'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <input
              type="text"
              value={newRefFolder}
              onChange={(e) => setNewRefFolder(e.target.value)}
              placeholder="Collection Folder"
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            />
            <select
              value={newRefVisibility}
              onChange={(e) => setNewRefVisibility(e.target.value as VisibilityLevel)}
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            >
              <option value="private">Private (เฉพาะฉัน)</option>
              <option value="team">Team Only</option>
              <option value="public">Public (แชร์ใน Community)</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={2}
              value={newRefNotes}
              onChange={(e) => setNewRefNotes(e.target.value)}
              placeholder="Creative Notes: ชอบอะไรในเรฟนี้ อยากนำไปต่อยอดเรื่องใด?"
              className="px-3.5 py-2.5 border border-[#DDDDDD] dark:border-[#333333] bg-white dark:bg-[#111111] text-sm"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-[#808080]">เลือกภาพ Mood Cover (หรือใช้ภาพตัวอย่างสตูดิโอ)</p>
              <div className="flex gap-2">
                {Object.values(EAKA_STAGE_IMAGES).map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setNewRefImage(img)}
                    className={`w-16 h-12 overflow-hidden border-2 cursor-pointer ${
                      newRefImage === img ? 'border-[#E60012]' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="Cover option" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              SAVE REFERENCE
            </button>
          </div>
        </form>
      )}

      {/* LIVE GOOGLE SEARCH GROUNDED RESULTS */}
      {mode === 'explore' && (searchSummary || groundedResults.length > 0) && (
        <section className="border border-[#111111] dark:border-[#444444] bg-[#F3F3F3] dark:bg-[#1C1C1C] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#DDDDDD] dark:border-[#333333] pb-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-[#E60012]">
                LIVE GOOGLE SEARCH GROUNDED RESULTS (VERIFIED SOURCES)
              </p>
              <h2 className="font-display font-bold text-lg text-[#111111] dark:text-white mt-0.5">
                ผลการค้นหาอ้างอิงจริงจากเว็บ
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setGroundedResults([]);
                setSearchSummary('');
              }}
              className="text-xs text-[#808080] hover:text-[#111111] cursor-pointer"
            >
              Clear
            </button>
          </div>

          {searchSummary && (
            <p className="text-sm text-[#333333] dark:text-[#CCCCCC] whitespace-pre-line leading-relaxed">
              {searchSummary}
            </p>
          )}

          {groundedResults.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groundedResults.map((res, idx) => (
                <div
                  key={`${res.url}-${idx}`}
                  className="bg-white dark:bg-[#111111] border border-[#DDDDDD] dark:border-[#333333] p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono text-[#E60012]">
                      {res.platform} · {res.verificationStatus}
                    </p>
                    <h3 className="text-sm font-bold text-[#111111] dark:text-white">{res.title}</h3>
                    <p className="text-xs text-[#808080] truncate">{res.sourceName}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#DDDDDD] dark:border-[#333333]">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-white hover:text-[#E60012]"
                    >
                      Open Source <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSaveGroundedResult(res)}
                      className="px-3 py-1.5 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[11px] font-semibold uppercase tracking-wider hover:bg-[#E60012] hover:text-white transition-colors cursor-pointer"
                    >
                      SAVE REF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SIDE-BY-SIDE COMPARE VIEW */}
      {compareMode && selectedRefs.length >= 2 && (
        <section className="border border-[#E60012] bg-white dark:bg-[#1C1C1C] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#111111] dark:text-white">
              REFERENCE COMPARISON ({selectedRefs.length} ITEMS)
            </h2>
            <button type="button" onClick={() => setCompareMode(false)} className="text-xs underline cursor-pointer">
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedRefs.slice(0, 3).map((refItem) => (
              <div key={refItem.id} className="border border-[#DDDDDD] dark:border-[#333333] p-4 space-y-2">
                <p className="text-xs font-mono text-[#E60012]">{refItem.category}</p>
                <p className="font-bold text-sm">{refItem.title}</p>
                <p className="text-xs text-[#333333] dark:text-[#AAAAAA]">
                  <strong>Why It Works:</strong> {refItem.aiAnalysis.whyItWorks || 'ยังไม่ได้วิเคราะห์'}
                </p>
                <p className="text-xs text-[#333333] dark:text-[#AAAAAA]">
                  <strong>Visual:</strong> {refItem.aiAnalysis.visualElements || '-'}
                </p>
                <p className="text-xs text-[#333333] dark:text-[#AAAAAA]">
                  <strong>Remix:</strong> {refItem.aiAnalysis.remixIdeas || '-'}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* REFERENCE MASONRY / EDITORIAL GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredRefs.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          const isAnalyzingThis = analyzingId === item.id;
          const hasInsight = Boolean(item.aiAnalysis?.whyItWorks);

          return (
            <article
              key={item.id}
              className={`bg-white dark:bg-[#1C1C1C] border transition-colors flex flex-col justify-between ${
                isSelected
                  ? 'border-2 border-[#E60012]'
                  : 'border-[#DDDDDD] dark:border-[#333333] hover:border-[#111111] dark:hover:border-white'
              }`}
            >
              <div>
                <div className="aspect-[4/3] bg-[#F3F3F3] dark:bg-[#292929] relative overflow-hidden border-b border-[#DDDDDD] dark:border-[#333333]">
                  <img
                    src={item.imageUrl || EAKA_STAGE_IMAGES.hero}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    aria-label={`Select ${item.title}`}
                    className={`absolute top-3 left-3 w-7 h-7 flex items-center justify-center border text-xs font-bold cursor-pointer ${
                      isSelected
                        ? 'bg-[#E60012] border-[#E60012] text-white'
                        : 'bg-white/95 border-[#111111] text-[#111111]'
                    }`}
                  >
                    {isSelected ? <Check className="w-4 h-4" /> : ''}
                  </button>
                  <span className="absolute top-3 right-3 bg-[#111111] text-white px-2 py-0.5 text-[10px] font-mono uppercase">
                    {item.isDemo ? 'DEMO' : item.visibility.toUpperCase()}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <p className="text-[11px] font-mono text-[#808080] dark:text-[#AAAAAA]">
                    {item.category} · {item.platform}
                  </p>
                  <h3 className="font-bold text-sm text-[#111111] dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#333333] dark:text-[#CCCCCC] leading-relaxed">
                    {item.moodNotes}
                  </p>

                  {hasInsight && (
                    <div className="pt-2 border-t border-[#DDDDDD] dark:border-[#333333] space-y-1 text-xs">
                      <p className="font-mono text-[10px] uppercase text-[#E60012]">
                        AI CREATIVE INSIGHT
                      </p>
                      <p className="text-[#333333] dark:text-[#AAAAAA] line-clamp-3">
                        {item.aiAnalysis.whyItWorks}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#DDDDDD] dark:border-[#333333] space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAnalyzeReference(item)}
                    disabled={isAnalyzingThis}
                    className="px-2.5 py-1 border border-[#111111] dark:border-[#444444] text-[11px] font-semibold uppercase hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-[#111111] transition-colors cursor-pointer"
                  >
                    {isAnalyzingThis ? 'DECODING...' : 'ANALYZE REF'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddRefToActiveProject(item.id)}
                    className="px-2.5 py-1 border border-[#DDDDDD] dark:border-[#333333] text-[11px] font-semibold uppercase hover:border-[#E60012] hover:text-[#E60012] transition-colors cursor-pointer"
                  >
                    ADD TO PROJECT
                  </button>
                  <button
                    type="button"
                    onClick={() => onTransformSelected([item])}
                    className="px-2.5 py-1 bg-[#E60012] text-white text-[11px] font-semibold uppercase cursor-pointer"
                  >
                    TRANSFORM
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#808080]">
                  <span>{item.authorName}</span>
                  <div className="flex items-center gap-3">
                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#111111] dark:hover:text-white inline-flex items-center gap-0.5"
                      >
                        Link <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {mode === 'community' && (
                      <button
                        type="button"
                        onClick={() => onLikeReference(item)}
                        className="inline-flex items-center gap-1 hover:text-[#E60012] cursor-pointer tabular-nums"
                      >
                        <Heart className="w-3.5 h-3.5" /> {item.likesCount}
                      </button>
                    )}
                    {mode === 'collection' && !item.isDemo && (
                      <button
                        type="button"
                        onClick={() => onDeleteReference(item.id)}
                        className="hover:text-[#E60012] cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* STICKY MULTI-SELECT TOOLBAR */}
      {selectedRefs.length > 0 && (
        <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#111111] text-white border border-[#333333] px-5 py-3 flex items-center gap-5 shadow-xl max-w-[95vw]">
          <span className="text-xs font-mono uppercase tracking-wider whitespace-nowrap">
            SELECTED {selectedRefs.length} REF{selectedRefs.length > 1 ? 'S' : ''}
          </span>
          <button
            type="button"
            onClick={() => onTransformSelected(selectedRefs)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-[#111111] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            TRANSFORM REFERENCES
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="text-xs text-[#AAAAAA] hover:text-white cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
