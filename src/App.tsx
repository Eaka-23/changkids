import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { LogIn, LogOut, Moon, Plus, Sun } from 'lucide-react';
import { AiCreativeStudio } from './components/AiCreativeStudio';
import { CreativeDnaPage } from './components/CreativeDnaPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { ProjectsDashboardPage } from './components/ProjectsDashboardPage';
import { ReferenceExplorerPage } from './components/ReferenceExplorerPage';
import {
  DEMO_REFERENCES,
  createBlankProject,
  createDemoThaiFuturePopProject,
  createEmptyProfile,
  sanitizeString,
  sanitizeStringList,
} from './lib/constants';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './lib/firebase';
import type { CreativeProfile, ReferenceItem, ShowProject } from './types/changkid';

type NavPage = 'home' | 'explore' | 'collection' | 'community' | 'projects' | 'studio' | 'dna';

function ChangKidApp() {
  const [darkMode, setDarkMode] = useState(false);
  const [page, setPage] = useState<NavPage>('home');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [profile, setProfile] = useState<CreativeProfile>(() =>
    createEmptyProfile('demo', 'Guest Creative')
  );
  const [references, setReferences] = useState<ReferenceItem[]>(DEMO_REFERENCES);
  const [projects, setProjects] = useState<ShowProject[]>(() => [
    createDemoThaiFuturePopProject('demo', 'Demo Creative Director'),
  ]);
  const [activeProjectId, setActiveProjectId] = useState<string>('demo_thai_future_pop_show');

  const [isSaving, setIsSaving] = useState(false);
  const [isRunningHomePrompt, setIsRunningHomePrompt] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        const userRef = doc(db, 'users', nextUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setProfile(snap.data() as CreativeProfile);
          } else {
            const fresh = createEmptyProfile(
              nextUser.uid,
              nextUser.displayName || nextUser.email?.split('@')[0] || 'Creator'
            );
            await setDoc(userRef, {
              ...fresh,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            setProfile(fresh);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${nextUser.uid}`);
        }
      } else {
        setProfile(createEmptyProfile('demo', 'Guest Creative'));
        setReferences(DEMO_REFERENCES);
        setProjects([createDemoThaiFuturePopProject('demo', 'Demo Creative Director')]);
        setActiveProjectId('demo_thai_future_pop_show');
      }
    });
    return unsub;
  }, []);

  // Firestore listeners (authenticated only)
  useEffect(() => {
    if (!authReady || !user) return;

    const uid = user.uid;
    const refsQuery = query(
      collection(db, 'references'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const unsubMyRefs = onSnapshot(
      refsQuery,
      (snap) => {
        const owned = snap.docs.map((d) => d.data() as ReferenceItem);
        setReferences((prev) => {
          const publicOthers = prev.filter((p) => p.ownerId !== uid && !p.isDemo);
          return [...owned, ...publicOthers, ...DEMO_REFERENCES];
        });
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'references')
    );

    const publicRefsQuery = query(
      collection(db, 'references'),
      where('visibility', '==', 'public'),
      limit(40)
    );
    const unsubPublicRefs = onSnapshot(
      publicRefsQuery,
      (snap) => {
        const pub = snap.docs.map((d) => d.data() as ReferenceItem);
        setReferences((prev) => {
          const map = new Map<string, ReferenceItem>();
          [...prev.filter((r) => r.ownerId === uid), ...pub, ...DEMO_REFERENCES].forEach((r) =>
            map.set(r.id, r)
          );
          return Array.from(map.values());
        });
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'references')
    );

    const projectsQuery = query(
      collection(db, 'projects'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as ShowProject);
        const demo = createDemoThaiFuturePopProject(uid, user.displayName || 'Creator');
        setProjects([...list, demo]);
        if (list.length > 0 && activeProjectId === 'demo_thai_future_pop_show') {
          setActiveProjectId(list[0].id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
    );

    return () => {
      unsubMyRefs();
      unsubPublicRefs();
      unsubProjects();
    };
  }, [authReady, user]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const handleSaveProfile = async (next: CreativeProfile) => {
    const clean: CreativeProfile = {
      ...next,
      uid: user?.uid || 'demo',
      displayName: sanitizeString(next.displayName, 80) || 'Creator',
      stageName: sanitizeString(next.stageName, 80),
      studioName: sanitizeString(next.studioName, 100),
      educationOrCareer: sanitizeString(next.educationOrCareer, 160),
      favoriteGenres: sanitizeString(next.favoriteGenres, 240),
      idolArtists: sanitizeString(next.idolArtists, 240),
      threeWords: sanitizeString(next.threeWords, 120),
      creativeStyle: sanitizeString(next.creativeStyle, 400),
      skills: sanitizeStringList(next.skills, 16, 64),
      strengths: sanitizeStringList(next.strengths, 12, 64),
      dreamShow: sanitizeString(next.dreamShow, 400),
    };
    setProfile(clean);
    if (!user) {
      setBannerMsg('บันทึกในโหมดทดลองแล้ว — เข้าสู่ระบบด้วย Google เพื่อซิงค์ข้อมูลถาวร');
      return;
    }
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clean.displayName,
        stageName: clean.stageName,
        role: clean.role,
        studioName: clean.studioName,
        educationOrCareer: clean.educationOrCareer,
        favoriteGenres: clean.favoriteGenres,
        idolArtists: clean.idolArtists,
        threeWords: clean.threeWords,
        creativeStyle: clean.creativeStyle,
        skills: clean.skills,
        strengths: clean.strengths,
        dreamShow: clean.dreamShow,
        consentAiAnalysis: clean.consentAiAnalysis,
        consentCommunity: clean.consentCommunity,
        dnaReport: clean.dnaReport,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveReference = async (refData: Omit<ReferenceItem, 'createdAt' | 'updatedAt'>) => {
    const clean: Omit<ReferenceItem, 'createdAt' | 'updatedAt'> = {
      ...refData,
      ownerId: user?.uid || 'demo',
      authorName: sanitizeString(profile.displayName, 80) || 'Creator',
      authorRole: sanitizeString(profile.role, 60) || 'Creative Show',
      title: sanitizeString(refData.title, 160) || 'Untitled Reference',
      category: sanitizeString(refData.category, 80) || 'Stage Design',
      platform: sanitizeString(refData.platform, 60) || 'Studio',
      sourceUrl: sanitizeString(refData.sourceUrl, 500),
      imageUrl: sanitizeString(refData.imageUrl, 500),
      folder: sanitizeString(refData.folder, 80) || 'General',
      moodNotes: sanitizeString(refData.moodNotes, 1500),
      tags: sanitizeStringList(refData.tags, 10, 64),
      likesCount: Math.max(0, Number(refData.likesCount) || 0),
    };
    if (!user) {
      setReferences((prev) => [clean, ...prev]);
      setBannerMsg('บันทึก Reference ใน Demo Mode แล้ว');
      return;
    }
    try {
      await setDoc(doc(db, 'references', clean.id), {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `references/${clean.id}`);
    }
  };

  const handleUpdateReference = async (item: ReferenceItem) => {
    if (!user || item.isDemo || item.ownerId !== user.uid) {
      setReferences((prev) => prev.map((r) => (r.id === item.id ? item : r)));
      return;
    }
    try {
      await updateDoc(doc(db, 'references', item.id), {
        title: sanitizeString(item.title, 160),
        category: sanitizeString(item.category, 80),
        moodNotes: sanitizeString(item.moodNotes, 1500),
        tags: sanitizeStringList(item.tags, 10, 64),
        aiAnalysis: item.aiAnalysis,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `references/${item.id}`);
    }
  };

  const handleDeleteReference = async (refId: string) => {
    if (!user) {
      setReferences((prev) => prev.filter((r) => r.id !== refId));
      return;
    }
    try {
      await deleteDoc(doc(db, 'references', refId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `references/${refId}`);
    }
  };

  const handleLikeReference = async (item: ReferenceItem) => {
    const nextLikes = (item.likesCount || 0) + 1;
    if (!user || item.isDemo) {
      setReferences((prev) => prev.map((r) => (r.id === item.id ? { ...r, likesCount: nextLikes } : r)));
      return;
    }
    try {
      await updateDoc(doc(db, 'references', item.id), {
        likesCount: nextLikes,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `references/${item.id}`);
    }
  };

  const handleCreateProject = async (title: string): Promise<ShowProject> => {
    const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const blank = createBlankProject(
      id,
      user?.uid || 'demo',
      profile.displayName,
      profile.role,
      title
    );
    if (!user) {
      setProjects((prev) => [blank, ...prev]);
      setActiveProjectId(blank.id);
      setPage('studio');
      return blank;
    }
    try {
      await setDoc(doc(db, 'projects', blank.id), {
        ...blank,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveProjectId(blank.id);
      setPage('studio');
      return blank;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${blank.id}`);
    }
  };

  const handleSaveProject = async (updated: ShowProject) => {
    if (!user || updated.isDemo) {
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      return;
    }
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'projects', updated.id), {
        ownerName: sanitizeString(updated.ownerName, 80) || profile.displayName,
        ownerRole: sanitizeString(updated.ownerRole, 60) || profile.role,
        reviewerEmail: sanitizeString(updated.reviewerEmail, 160),
        visibility: updated.visibility,
        title: sanitizeString(updated.title, 140) || 'Untitled Show',
        currentStage: updated.currentStage,
        approvalStatus: updated.approvalStatus,
        approvalNotes: sanitizeString(updated.approvalNotes, 1500),
        approvedBy: sanitizeString(updated.approvedBy, 120),
        humanGates: updated.humanGates,
        projectMeta: updated.projectMeta,
        briefData: updated.briefData,
        referenceStage: updated.referenceStage,
        bigIdeaStage: updated.bigIdeaStage,
        developmentStage: updated.developmentStage,
        showDesignStage: updated.showDesignStage,
        productionPlan: updated.productionPlan,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `projects/${updated.id}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      return;
    }
    try {
      await deleteDoc(doc(db, 'projects', projectId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
    }
  };

  const handleDuplicateProject = async (source: ShowProject) => {
    const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const copy: ShowProject = {
      ...source,
      id,
      ownerId: user?.uid || 'demo',
      ownerName: profile.displayName,
      ownerRole: profile.role,
      title: `${source.title.replace(/\s*\(Demo\)$/, '')} v2`,
      approvalStatus: 'draft',
      approvedBy: '',
      isDemo: false,
      humanGates: { ...source.humanGates, gate3FinalApproved: false },
    };
    if (!user) {
      setProjects((prev) => [copy, ...prev]);
      setActiveProjectId(copy.id);
      return;
    }
    try {
      await setDoc(doc(db, 'projects', copy.id), {
        ...copy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setActiveProjectId(copy.id);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${copy.id}`);
    }
  };

  const handleRunHomeMasterPrompt = async (rawPrompt: string) => {
    setIsRunningHomePrompt(true);
    try {
      const res = await fetch('/api/agents/master-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawPrompt, role: profile.role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Master Agent failed');

      const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const proj = createBlankProject(
        id,
        user?.uid || 'demo',
        profile.displayName,
        profile.role,
        data.projectTitle || rawPrompt.slice(0, 60)
      );
      proj.projectMeta.projectType = data.projectType || proj.projectMeta.projectType;
      proj.projectMeta.venueType = data.venueType || proj.projectMeta.venueType;
      proj.projectMeta.targetAudience = data.targetAudience || proj.projectMeta.targetAudience;
      proj.briefData.theme = data.theme || '';
      proj.briefData.objective = data.objective || rawPrompt;
      proj.briefData.coreMessage = data.coreMessage || '';
      proj.briefData.emotionalArc = data.emotionalArc || '';
      proj.briefData.constraints = data.constraints || '';
      proj.briefData.painPointSpark = data.painPointSpark || '';

      if (!user) {
        setProjects((prev) => [proj, ...prev]);
      } else {
        await setDoc(doc(db, 'projects', proj.id), {
          ...proj,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setActiveProjectId(proj.id);
      setPage('studio');
    } catch (err) {
      setBannerMsg(err instanceof Error ? err.message : 'ไม่สามารถสร้างโปรเจกต์จาก Master Agent ได้');
    } finally {
      setIsRunningHomePrompt(false);
    }
  };

  const handleTransformSelected = async (selectedRefs: ReferenceItem[]) => {
    if (!activeProject) return;
    const ids = Array.from(
      new Set([...activeProject.referenceStage.attachedRefIds, ...selectedRefs.map((r) => r.id)])
    ).slice(0, 20);
    const updated: ShowProject = {
      ...activeProject,
      currentStage: 5,
      referenceStage: { ...activeProject.referenceStage, attachedRefIds: ids },
    };
    await handleSaveProject(updated);
    setPage('studio');
  };

  const handleAddRefToActiveProject = async (refId: string) => {
    if (!activeProject) return;
    if (activeProject.referenceStage.attachedRefIds.includes(refId)) {
      setBannerMsg(`Reference นี้ถูกเพิ่มใน "${activeProject.title}" แล้ว`);
      return;
    }
    await handleSaveProject({
      ...activeProject,
      referenceStage: {
        ...activeProject.referenceStage,
        attachedRefIds: [...activeProject.referenceStage.attachedRefIds, refId].slice(0, 20),
      },
    });
    setBannerMsg(`เพิ่ม Reference เข้าโปรเจกต์ "${activeProject.title}" แล้ว`);
  };

  const navLinks: { id: NavPage; label: string }[] = [
    { id: 'home', label: 'HOME' },
    { id: 'explore', label: 'EXPLORE REF' },
    { id: 'collection', label: 'MY COLLECTION' },
    { id: 'community', label: 'COMMUNITY' },
    { id: 'projects', label: 'MY PROJECTS' },
    { id: 'studio', label: 'AI STUDIO' },
    { id: 'dna', label: 'MY DNA' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#111111] text-[#111111] dark:text-white flex flex-col">
      {/* TOP BAR CONTRACT: BRAND WORDMARK | NAV LINKS | PRIMARY ACTION */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-sm border-b border-[#DDDDDD] dark:border-[#333333] px-6 md:px-10 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => setPage('home')}
          className="font-display font-extrabold text-xl tracking-tight text-[#111111] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          ChangKid<span className="text-[#E60012]">.</span>
        </button>

        <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold tracking-wider">
          {navLinks.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'border-[#E60012] text-[#E60012]'
                    : 'border-transparent text-[#333333] dark:text-[#AAAAAA] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setDarkMode((v) => !v)}
            aria-label="Toggle Light/Dark Mode"
            className="p-2 border border-[#DDDDDD] dark:border-[#333333] hover:border-[#111111] dark:hover:border-white cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCreateProject('โปรเจกต์โชว์ใหม่')}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-[#E60012] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                NEW PROJECT
              </button>
              <button
                type="button"
                onClick={() => signOutUser()}
                title={`ออกจากระบบ (${user.email})`}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#DDDDDD] dark:border-[#333333] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{profile.displayName}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold uppercase tracking-wider hover:bg-[#E60012] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              SIGN IN WITH GOOGLE
            </button>
          )}
        </div>
      </header>

      {/* DEMO MODE / SYSTEM NOTICE STRIP */}
      {(!user || bannerMsg) && (
        <div className="bg-[#F3F3F3] dark:bg-[#1C1C1C] border-b border-[#DDDDDD] dark:border-[#333333] px-6 md:px-10 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[#333333] dark:text-[#CCCCCC]">
            {bannerMsg ||
              'DEMO MODE ACTIVE · ทดลองใช้งานทุก AI Agents ได้ทันที หรือ Sign in with Google เพื่อบันทึกโปรเจกต์และคลัง Reference ลง Cloud Firestore'}
          </span>
          {bannerMsg && (
            <button
              type="button"
              onClick={() => setBannerMsg('')}
              className="text-[#E60012] font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* MAIN VIEWPORT */}
      <div className="flex-1 pb-16 xl:pb-0">
        {page === 'home' && (
          <HomePage
            onRunMasterPrompt={handleRunHomeMasterPrompt}
            isRunningPrompt={isRunningHomePrompt}
            onNavigate={setPage}
            onOpenProject={(proj) => {
              setActiveProjectId(proj.id);
              setPage('studio');
            }}
            onLoadDemoProject={() => {
              setActiveProjectId('demo_thai_future_pop_show');
              setPage('studio');
            }}
            recentProjects={projects}
            recommendedRefs={DEMO_REFERENCES}
          />
        )}

        {(page === 'explore' || page === 'collection' || page === 'community') && (
          <ReferenceExplorerPage
            mode={page}
            references={references}
            currentUid={user?.uid || null}
            dnaSummary={profile.dnaReport?.creativeStyle || profile.creativeStyle}
            onSaveReference={handleSaveReference}
            onUpdateReference={handleUpdateReference}
            onDeleteReference={handleDeleteReference}
            onLikeReference={handleLikeReference}
            onTransformSelected={handleTransformSelected}
            onAddRefToActiveProject={handleAddRefToActiveProject}
          />
        )}

        {page === 'projects' && (
          <ProjectsDashboardPage
            projects={projects}
            onCreateProject={async (title) => {
              await handleCreateProject(title);
            }}
            onOpenProject={(proj) => {
              setActiveProjectId(proj.id);
              setPage('studio');
            }}
            onLoadDemoProject={() => {
              setActiveProjectId('demo_thai_future_pop_show');
              setPage('studio');
            }}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {page === 'studio' && activeProject && (
          <AiCreativeStudio
            project={activeProject}
            profile={profile}
            allReferences={references}
            onSaveProject={handleSaveProject}
            onDuplicateProject={handleDuplicateProject}
            isSaving={isSaving}
          />
        )}

        {page === 'dna' && (
          <CreativeDnaPage
            profile={profile}
            onSaveProfile={handleSaveProfile}
            isSaving={isSaving}
          />
        )}
      </div>

      {/* MOBILE / TABLET BOTTOM QUICK NAVIGATION */}
      <nav className="xl:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-[#111111] border-t border-[#DDDDDD] dark:border-[#333333] grid grid-cols-5 text-[10px] font-mono uppercase no-print">
        {[
          { id: 'home' as NavPage, label: 'Home' },
          { id: 'explore' as NavPage, label: 'Explore' },
          { id: 'projects' as NavPage, label: 'Projects' },
          { id: 'studio' as NavPage, label: 'AI Studio' },
          { id: 'dna' as NavPage, label: 'My DNA' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPage(item.id)}
            className={`py-3 text-center cursor-pointer ${
              page === item.id ? 'text-[#E60012] font-bold' : 'text-[#808080]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ChangKidApp />
    </ErrorBoundary>
  );
}
