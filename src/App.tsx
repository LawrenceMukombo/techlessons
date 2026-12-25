import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Home,
  BookOpen,
  Compass,
  Dumbbell,
  Award,
  Download,
  User,
  Users,
  ClipboardList,
  BarChart3,
  FileText,
  Settings,
  ShieldCheck,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  AlertTriangle,
  MessageSquare,
  FolderKanban,
  Radio,
  HeartHandshake,
  Package,
  ShieldAlert,
} from 'lucide-react';
import type {
  AppLocale,
  AssignmentRecord,
  BadgeRecord,
  CertificateRecord,
  GamificationProfile,
  LearningPathId,
  LessonItem,
  LessonProgressRecord,
  MissedQuestionRecord,
  ModuleItem,
  OnlineUserItem,
  UserProfile,
} from '../shared/types';
import { apiRequest, getStoredToken, setStoredToken, setUnauthorizedHandler } from './lib/api';
import {
  clearSyncedEvents,
  enqueueOfflineMutation,
  enqueueSyncEvent,
  flushOfflineMutations,
  getCachedUserProfile,
  getOfflineKv,
  getOfflineLessons,
  getOfflineModules,
  getQueuedMutations,
  getQueuedSyncEvents,
  prepareFullOfflinePack,
  removeOfflineLesson,
  saveAllOfflineLessons,
  saveCachedUserProfile,
  saveOfflineLesson,
  saveOfflineModules,
} from './lib/offline';
import { EN_STRINGS } from './i18n/en';
import { getLocalePack } from './i18n/translations';
import { AccessibilityBar, type AccessibilityState } from './components/AccessibilityBar';
import { AuthView } from './components/AuthView';
import { LessonPlayer } from './components/LessonPlayer';
import { LearnerPortal, type LearnerTab } from './components/LearnerPortal';
import type { TeacherTab } from './components/TeacherPortal';
import type { AdminTab } from './components/AdminPortal';
import { WelcomeLiveBanner } from './components/WelcomeLiveBanner';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LegalPoliciesModal, type LegalTab } from './components/LegalPoliciesModal';
import { OnboardingPlacementModal } from './components/OnboardingPlacementModal';
import { BrandLogo } from './components/BrandLogo';
import { ConfettiCelebration } from './components/ConfettiCelebration';
import { playCelebrationChime } from './lib/gamification';
import { cacheLessonNarrationOffline } from './lib/speech';

const TeacherPortal = lazy(() => import('./components/TeacherPortal').then((m) => ({ default: m.TeacherPortal })));
const AdminPortal = lazy(() => import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal })));
const CollaborationHub = lazy(() =>
  import('./components/CollaborationHub').then((m) => ({ default: m.CollaborationHub }))
);
const ProjectSandbox = lazy(() => import('./components/ProjectSandbox').then((m) => ({ default: m.ProjectSandbox })));
const LiveClassroomMode = lazy(() =>
  import('./components/LiveClassroomMode').then((m) => ({ default: m.LiveClassroomMode }))
);
const GuardianPortal = lazy(() => import('./components/GuardianPortal').then((m) => ({ default: m.GuardianPortal })));
const ScormLibraryAndPlayer = lazy(() =>
  import('./components/ScormLibraryAndPlayer').then((m) => ({ default: m.ScormLibraryAndPlayer }))
);
const ScamAwarenessHub = lazy(() =>
  import('./components/ScamAwarenessHub').then((m) => ({ default: m.ScamAwarenessHub }))
);

type WorkspaceMode = 'learner' | 'teacher' | 'admin' | 'collaborate' | 'projects' | 'live' | 'guardian' | 'scorm' | 'scams';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [booting, setBooting] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Categorized collapsible sidebar groups
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    learn: true,
    personal: true,
    teaching: true,
    admin: true,
  });

  const [mode, setMode] = useState<WorkspaceMode>('learner');
  const [learnerTab, setLearnerTab] = useState<LearnerTab>('home');
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('classes');
  const [adminTab, setAdminTab] = useState<AdminTab>('content');

  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [learningPath, setLearningPath] = useState<LearningPathId>('build');

  const [progressMap, setProgressMap] = useState<Record<string, LessonProgressRecord>>({});
  const [badges, setBadges] = useState<BadgeRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [arcadeBonusXp, setArcadeBonusXp] = useState(0);
  const [persistedStreak, setPersistedStreak] = useState(0);
  const [missedQuestions, setMissedQuestions] = useState<MissedQuestionRecord[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUserItem[]>([]);
  const [availability, setAvailability] = useState<'available' | 'focus'>('available');
  const [statusText, setStatusText] = useState('Exploring DigiSpark lessons');
  const [collabRecipientId, setCollabRecipientId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [locale, setLocale] = useState<AppLocale>(() => {
    try {
      return (localStorage.getItem('digispark_locale') as AppLocale) || 'en';
    } catch {
      return 'en';
    }
  });
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [offlineReady, setOfflineReady] = useState(false);
  const [preparingOffline, setPreparingOffline] = useState(false);
  const [offlineToast, setOfflineToast] = useState('');
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>;
  } | null>(null);
  const [idleLocked, setIdleLocked] = useState(false);
  const [celebration, setCelebration] = useState<{ title: string; subtitle: string; xp: number } | null>(null);

  const [a11y, setA11y] = useState<AccessibilityState>({
    textSize: 'md',
    highContrast: false,
    simpleReadingMode: false,
    narrationEnabled: false,
  });

  // Apply text size directly to <html> so every rem-based Tailwind font scales immediately
  useEffect(() => {
    const scalePx: Record<AccessibilityState['textSize'], string> = {
      sm: '14px',
      md: '16px',
      lg: '18.5px',
      xl: '21px',
    };
    document.documentElement.style.fontSize = scalePx[a11y.textSize] || '16px';
    document.documentElement.classList.toggle('high-contrast', a11y.highContrast);
    document.documentElement.classList.toggle('dark-theme', Boolean(a11y.darkMode) && !a11y.highContrast);
  }, [a11y.textSize, a11y.highContrast, a11y.darkMode]);

  // Global Ctrl+K / Cmd+K shortcut for Instant Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load user bookmarks and study notes when signed in
  useEffect(() => {
    if (!user || isGuest || !isOnline) return;
    (async () => {
      try {
        const [bRes, nRes] = await Promise.all([
          apiRequest<{ lessonIds: string[] }>('/api/bookmarks'),
          apiRequest<{ notes: Record<string, { content: string }> }>('/api/notes'),
        ]);
        setBookmarkedIds(new Set(bRes.data.lessonIds));
        const flatNotes: Record<string, string> = {};
        for (const [lid, obj] of Object.entries(nRes.data.notes || {})) {
          flatNotes[lid] = obj.content;
        }
        setNotesMap(flatNotes);
      } catch {
        // ignore offline
      }
    })();
  }, [user, isGuest, isOnline]);

  const handleToggleBookmark = async (lessonId: string) => {
    const next = new Set(bookmarkedIds);
    if (next.has(lessonId)) next.delete(lessonId);
    else next.add(lessonId);
    setBookmarkedIds(next);
    if (user && !isGuest) {
      if (isOnline) {
        try {
          await apiRequest(`/api/bookmarks/${lessonId}`, { method: 'POST' });
        } catch {
          await enqueueOfflineMutation({ url: `/api/bookmarks/${lessonId}`, method: 'POST', label: 'Bookmark toggle' });
        }
      } else {
        await enqueueOfflineMutation({ url: `/api/bookmarks/${lessonId}`, method: 'POST', label: 'Bookmark toggle' });
      }
      await loadOfflineState(user.id);
    }
  };

  const handleSaveNote = async (lessonId: string, content: string) => {
    setNotesMap((prev) => ({ ...prev, [lessonId]: content }));
    if (user && !isGuest) {
      const payload = JSON.stringify({ content });
      if (isOnline) {
        try {
          await apiRequest(`/api/notes/${lessonId}`, { method: 'PUT', body: payload });
        } catch {
          await enqueueOfflineMutation({ url: `/api/notes/${lessonId}`, method: 'PUT', body: payload, label: 'Study note' });
        }
      } else {
        await enqueueOfflineMutation({ url: `/api/notes/${lessonId}`, method: 'PUT', body: payload, label: 'Study note' });
      }
      await loadOfflineState(user.id);
    }
  };

  const handleChangeLocale = (nextLocale: AppLocale) => {
    setLocale(nextLocale);
    try {
      localStorage.setItem('digispark_locale', nextLocale);
    } catch {
      // ignore storage errors
    }
  };

  const handleSignOut = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // ignore network errors on logout
    }
    setStoredToken(null);
    void saveCachedUserProfile(null);
    setUser(null);
    setIsGuest(false);
    setActiveLesson(null);
    setProgressMap({});
    setBadges([]);
    setCertificates([]);
    setAssignments([]);
    setArcadeBonusXp(0);
    setPersistedStreak(0);
    setMissedQuestions([]);
    setOnlineUsers([]);
    setAvailability('available');
    setStatusText('Exploring DigiSpark lessons');
    setCollabRecipientId(null);
    setIdleLocked(false);
    // Reset accessibility preferences on shared-device sign-out so the next learner starts fresh
    setA11y({ textSize: 'md', highContrast: false, simpleReadingMode: false, narrationEnabled: false });
  }, []);

  // Shared-device 15-minute inactivity auto-lock (works even offline!)
  useEffect(() => {
    if (!user || isGuest) return;
    let timer = window.setTimeout(() => setIdleLocked(true), 15 * 60 * 1000);
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdleLocked(true), 15 * 60 * 1000);
    };
    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user, isGuest]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setIsGuest(false);
    });
  }, []);

  // Online / Offline & PWA Install Prompt listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    void getOfflineKv<string>('full_offline_ready_at').then((ts) => {
      if (ts) setOfflineReady(true);
    });
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const loadCurriculum = useCallback(async () => {
    try {
      const [modRes, lesRes] = await Promise.all([
        apiRequest<{ modules: ModuleItem[] }>('/api/modules'),
        apiRequest<{ lessons: LessonItem[] }>('/api/lessons'),
      ]);
      setModules(modRes.data.modules);
      setLessons(lesRes.data.lessons);
      // Automatically mirror ALL 10 modules & 51 lessons into IndexedDB for 100% offline readiness
      await Promise.all([
        saveOfflineModules(modRes.data.modules),
        saveAllOfflineLessons(lesRes.data.lessons),
      ]);
      setDownloadedIds(new Set(lesRes.data.lessons.map((l) => l.id)));
    } catch {
      // Offline fallback: restore both modules and all lessons from IndexedDB
      const [offlineMods, offlineLessons] = await Promise.all([getOfflineModules(), getOfflineLessons()]);
      if (offlineMods.length > 0) setModules(offlineMods);
      if (offlineLessons.length > 0) setLessons(offlineLessons);
    }
  }, []);

  const loadOfflineState = useCallback(async (uid?: string) => {
    const saved = await getOfflineLessons();
    setDownloadedIds(new Set(saved.map((l) => l.id)));
    const [queued, muts] = await Promise.all([getQueuedSyncEvents(uid), getQueuedMutations()]);
    setPendingSyncCount(queued.length + muts.length);
  }, []);

  const loadProgress = useCallback(async (u: UserProfile) => {
    if (u.isMinor && u.consentStatus !== 'verified') return;
    try {
      const res = await apiRequest<{
        gamification?: GamificationProfile;
        progress: LessonProgressRecord[];
        badges: BadgeRecord[];
        certificates: CertificateRecord[];
        assignments: AssignmentRecord[];
      }>('/api/progress');
      const map: Record<string, LessonProgressRecord> = {};
      for (const p of res.data.progress) map[p.lessonId] = p;
      setProgressMap(map);
      setBadges(res.data.badges);
      setCertificates(res.data.certificates);
      setAssignments(res.data.assignments);
      if (res.data.gamification) {
        setArcadeBonusXp(res.data.gamification.arcadeXp);
        setPersistedStreak(res.data.gamification.currentStreak);
        setMissedQuestions(res.data.gamification.missedQuestions || []);
      }
    } catch {
      // allow offline browsing
    }
  }, []);

  const syncPendingEvents = useCallback(async () => {
    if (!isOnline) return;
    const queued = user ? await getQueuedSyncEvents(user.id) : [];
    const muts = await getQueuedMutations();
    if (queued.length === 0 && muts.length === 0) return;
    setSyncing(true);
    try {
      if (user && queued.length > 0) {
        await apiRequest('/api/progress/sync', {
          method: 'POST',
          body: JSON.stringify({ events: queued }),
        });
        await clearSyncedEvents(queued.map((q) => q.clientEventId));
      }
      if (muts.length > 0) {
        await flushOfflineMutations();
      }
      await loadOfflineState(user?.id);
      if (user) await loadProgress(user);
    } catch {
      // keep queued for next retry
    } finally {
      setSyncing(false);
    }
  }, [user, isOnline, loadProgress, loadOfflineState]);

  const handlePrepareFullOffline = useCallback(async () => {
    if (preparingOffline) return;
    setPreparingOffline(true);
    setOfflineToast('Preparing 100% offline pack (all 102 lessons, 18 scam stories, games & app screens)...');
    try {
      await prepareFullOfflinePack(modules, lessons, (_pct, label) => setOfflineToast(label));
      setOfflineReady(true);
      await loadOfflineState(user?.id);
      setTimeout(() => setOfflineToast(''), 5000);
    } catch {
      setOfflineToast('Some items could not be cached while offline — retry when connected.');
    } finally {
      setPreparingOffline(false);
    }
  }, [preparingOffline, modules, lessons, loadOfflineState, user?.id]);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    setDeferredInstallPrompt(null);
  };

  useEffect(() => {
    if (isOnline && user) {
      syncPendingEvents();
    }
  }, [isOnline, user, syncPendingEvents]);

  // Automatically warm full offline cache in the background once lessons load online
  useEffect(() => {
    if (!isOnline || modules.length === 0 || lessons.length === 0 || offlineReady) return;
    const timer = window.setTimeout(() => {
      void prepareFullOfflinePack(modules, lessons)
        .then(() => setOfflineReady(true))
        .catch(() => undefined);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [isOnline, modules, lessons, offlineReady]);

  // Live online presence heartbeat and online-user directory polling
  const syncPresence = useCallback(
    async (override?: { availability?: 'available' | 'focus'; statusText?: string }) => {
      if (!user || isGuest || !isOnline) return;
      const nextAvailability = override?.availability ?? availability;
      const effectiveStatus =
        override?.statusText ?? (activeLesson ? `Studying: ${activeLesson.title}` : statusText);
      try {
        await apiRequest('/api/presence/heartbeat', {
          method: 'POST',
          body: JSON.stringify({
            availability: nextAvailability,
            statusText: effectiveStatus,
          }),
        });
        const res = await apiRequest<{ onlineCount: number; users: OnlineUserItem[] }>('/api/presence/online');
        setOnlineUsers(res.data.users);
      } catch {
        // Ignore transient offline errors
      }
    },
    [user, isGuest, isOnline, availability, statusText, activeLesson]
  );

  useEffect(() => {
    if (!user || isGuest || !isOnline) return;
    syncPresence();
    const id = window.setInterval(() => {
      syncPresence();
    }, 25000);
    return () => window.clearInterval(id);
  }, [user, isGuest, isOnline, syncPresence]);

  const handleUpdatePresence = useCallback(
    async (next: { availability?: 'available' | 'focus'; statusText?: string }) => {
      if (next.availability) setAvailability(next.availability);
      if (next.statusText !== undefined) setStatusText(next.statusText);
      await syncPresence(next);
    },
    [syncPresence]
  );

  const handleToggleAvailability = useCallback(() => {
    const next = availability === 'available' ? 'focus' : 'available';
    handleUpdatePresence({ availability: next });
  }, [availability, handleUpdatePresence]);

  // Initial session restore
  useEffect(() => {
    (async () => {
      await loadCurriculum();
      const token = getStoredToken();
      if (token) {
        try {
          const res = await apiRequest<{ user: UserProfile }>('/api/auth/me');
          const u = res.data.user;
          setUser(u);
          await saveCachedUserProfile(u);
          setLearningPath(u.learningPath);
          setA11y({
            textSize: u.preferredTextSize,
            highContrast: u.highContrast,
            simpleReadingMode: u.simpleReadingMode,
            narrationEnabled: u.narrationEnabled,
          });
          if (u.role === 'admin') setMode('admin');
          else if (u.role === 'teacher') setMode('teacher');
          else setMode('learner');
          await loadProgress(u);
          await loadOfflineState(u.id);
        } catch {
          // 100% Offline session persistence: if offline, restore cached user profile instead of logging out!
          const cached = await getCachedUserProfile();
          if (cached && !navigator.onLine) {
            setUser(cached);
            setLearningPath(cached.learningPath);
            await loadProgress(cached);
            await loadOfflineState(cached.id);
          } else {
            setStoredToken(null);
          }
        }
      } else {
        // If opened in a fresh tab / installed PWA while 100% offline, restore cached profile or Guest Mode automatically
        if (!navigator.onLine) {
          const cached = await getCachedUserProfile();
          if (cached) {
            setUser(cached);
            setLearningPath(cached.learningPath);
            await loadProgress(cached);
            await loadOfflineState(cached.id);
          } else {
            setIsGuest(true);
            setMode('learner');
            setLearnerTab('home');
            await loadOfflineState();
          }
        } else {
          await loadOfflineState();
        }
      }
      setBooting(false);
    })();
  }, [loadCurriculum, loadProgress, loadOfflineState]);

  const handleAuthenticated = async (u: UserProfile) => {
    setUser(u);
    void saveCachedUserProfile(u);
    setIsGuest(false);
    setLearningPath(u.learningPath);
    setA11y({
      textSize: u.preferredTextSize,
      highContrast: u.highContrast,
      simpleReadingMode: u.simpleReadingMode,
      narrationEnabled: u.narrationEnabled,
    });
    if (u.role === 'admin') {
      setMode('admin');
      setAdminTab('content');
    } else if (u.role === 'teacher') {
      setMode('teacher');
      setTeacherTab('classes');
    } else {
      setMode('learner');
      setLearnerTab('home');
    }
    await loadCurriculum();
    await loadProgress(u);
    await loadOfflineState(u.id);
  };

  const handleA11yChange = async (patch: Partial<AccessibilityState>) => {
    const next = { ...a11y, ...patch };
    setA11y(next);
    if (user && !isGuest) {
      try {
        await apiRequest('/api/auth/preferences', {
          method: 'PATCH',
          body: JSON.stringify({
            preferredTextSize: next.textSize,
            highContrast: next.highContrast,
            simpleReadingMode: next.simpleReadingMode,
            narrationEnabled: next.narrationEnabled,
          }),
        });
      } catch {
        // ignore when offline
      }
    }
  };

  const handleChangePath = async (nextPath: LearningPathId) => {
    setLearningPath(nextPath);
    if (user && !isGuest) {
      try {
        await apiRequest('/api/auth/preferences', {
          method: 'PATCH',
          body: JSON.stringify({ learningPath: nextPath }),
        });
      } catch {
        // ignore offline
      }
    }
  };

  const handleToggleDownload = async (lesson: LessonItem) => {
    if (downloadedIds.has(lesson.id)) {
      await removeOfflineLesson(lesson.id);
    } else {
      await saveOfflineLesson(lesson);
      if (isOnline && lesson.content.narrationScript) {
        void cacheLessonNarrationOffline(lesson.content.narrationScript);
      }
    }
    await loadOfflineState(user?.id);
  };

  const handleDownloadModule = async (moduleId: string) => {
    const target = lessons.filter((l) => l.moduleId === moduleId);
    for (const l of target) {
      await saveOfflineLesson(l);
    }
    await loadOfflineState(user?.id);
  };

  const handleSubmitProgress = async (payload: {
    lessonId: string;
    scorePercent: number;
    answers: Record<string, number>;
    simulationCompleted: boolean;
    timeSpentSeconds: number;
  }) => {
    const mastered = payload.simulationCompleted && payload.scorePercent >= 80;
    const earnedXp = mastered ? 170 : 80;
    playCelebrationChime(mastered ? 'mastery' : 'step');
    setCelebration({
      title: mastered ? 'Lesson Mastered!' : 'Lesson Completed!',
      subtitle: mastered
        ? `Awesome work! You scored ${payload.scorePercent}% and completed the interactive simulation.`
        : `You scored ${payload.scorePercent}%. Complete the simulation and score 80%+ anytime for Mastery!`,
      xp: earnedXp,
    });
    // Update local state immediately so UI feels instant
    setProgressMap((prev) => {
      const existing = prev[payload.lessonId];
      return {
        ...prev,
        [payload.lessonId]: {
          id: existing?.id || `local-${payload.lessonId}`,
          userId: user?.id || 'guest',
          lessonId: payload.lessonId,
          completed: true,
          mastered: Boolean(existing?.mastered) || mastered,
          simulationCompleted: Boolean(existing?.simulationCompleted) || payload.simulationCompleted,
          bestScore: Math.max(existing?.bestScore || 0, payload.scorePercent),
          lastScore: payload.scorePercent,
          attempts: (existing?.attempts || 0) + 1,
          timeSpentSeconds: (existing?.timeSpentSeconds || 0) + payload.timeSpentSeconds,
          flaggedForHelp: Boolean(existing?.flaggedForHelp),
          helpNote: existing?.helpNote || null,
          completedAt: existing?.completedAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      };
    });

    if (isGuest || !user) return;

    const clientEventId = `evt-${user.id}-${payload.lessonId}-${Date.now()}`;
    if (!isOnline) {
      await enqueueSyncEvent({
        clientEventId,
        userId: user.id,
        lessonId: payload.lessonId,
        scorePercent: payload.scorePercent,
        answers: payload.answers,
        simulationCompleted: payload.simulationCompleted,
        timeSpentSeconds: payload.timeSpentSeconds,
        completed: true,
        queuedAt: new Date().toISOString(),
      });
      await loadOfflineState(user.id);
      return;
    }

    try {
      await apiRequest('/api/progress/submit', {
        method: 'POST',
        body: JSON.stringify({ ...payload, clientEventId, completed: true }),
      });
      await loadProgress(user);
    } catch {
      // Queue if connection dropped mid-request
      await enqueueSyncEvent({
        clientEventId,
        userId: user.id,
        lessonId: payload.lessonId,
        scorePercent: payload.scorePercent,
        answers: payload.answers,
        simulationCompleted: payload.simulationCompleted,
        timeSpentSeconds: payload.timeSpentSeconds,
        completed: true,
        queuedAt: new Date().toISOString(),
      });
      await loadOfflineState(user.id);
    }
  };

  const handleFlagHelp = async (lessonId: string, note: string) => {
    if (!user || isGuest) return;
    await apiRequest('/api/progress/flag-help', {
      method: 'POST',
      body: JSON.stringify({ lessonId, note }),
    });
  };

  const rootClass = [
    `text-scale-${a11y.textSize}`,
    a11y.highContrast ? 'high-contrast' : '',
    a11y.simpleReadingMode ? 'simple-reading' : '',
  ].join(' ');

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-semibold text-teal-800">
        Loading DigiSpark...
      </div>
    );
  }

  // Unauthenticated view
  if (!user && !isGuest) {
    return (
      <div className={rootClass}>
        <AccessibilityBar
          a11y={a11y}
          onChange={handleA11yChange}
          isOnline={isOnline}
          pendingSyncCount={pendingSyncCount}
          onSyncNow={syncPendingEvents}
          syncing={syncing}
        />
        <AuthView
          onAuthenticated={handleAuthenticated}
          onEnterGuestMode={() => {
            setIsGuest(true);
            setMode('learner');
            setLearnerTab('home');
          }}
        />
      </div>
    );
  }

  // Shared-Device Inactivity Lock Screen (works offline too)
  if (idleLocked && user) {
    return (
      <div className={`flex min-h-screen items-center justify-center bg-slate-900 p-4 text-white ${rootClass}`}>
        <div className="max-w-md rounded-2xl border-2 border-amber-400 bg-slate-800 p-6 text-center space-y-4 shadow-2xl">
          <h1 className="text-xl font-extrabold">{EN_STRINGS.idleLock.title}</h1>
          <p className="text-sm text-slate-200">{EN_STRINGS.idleLock.message}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-500"
          >
            {EN_STRINGS.idleLock.action}
          </button>
        </div>
      </div>
    );
  }

  // Minor Pending Parental Consent Gate (Proposed Zambia Consent Flow)
  if (user && user.isMinor && user.consentStatus !== 'verified' && !isGuest) {
    return (
      <div className={`min-h-screen bg-slate-50 ${rootClass}`}>
        <AccessibilityBar
          a11y={a11y}
          onChange={handleA11yChange}
          isOnline={isOnline}
          pendingSyncCount={0}
          onSyncNow={syncPendingEvents}
          syncing={false}
        />
        <main className="mx-auto max-w-2xl px-4 py-12">
          <div className="hc-surface rounded-2xl border-2 border-amber-300 bg-white p-8 shadow-md space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950">
              <AlertTriangle className="h-4 w-4" /> Account Pending Guardian Consent Verification
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Almost Ready, {user.displayName}!</h1>
            <p className="text-sm leading-relaxed text-slate-700">
              To protect young learners under 18 (proposed Zambia Data Protection Act pilot flow), personal profiles remain
              pending until a parent/guardian consent verification is recorded by the school or platform administrator.
            </p>
            <div className="rounded-xl bg-teal-50 p-4 text-xs text-teal-950">
              <strong>You can still learn right now!</strong> Switch to non-personal <strong>Offline Classroom Guest Mode</strong> to explore all 51 interactive lessons without storing personal data.
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsGuest(true);
                  setMode('learner');
                  setLearnerTab('home');
                }}
                className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
              >
                Continue in Classroom Guest Mode
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Sign Out / Switch Profile
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const toggleGroup = (key: string) => setOpenGroups((g) => ({ ...g, [key]: !g[key] }));

  const navBtn = (active: boolean, onClick: () => void, icon: React.ReactNode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setActiveLesson(null);
        onClick();
        setSidebarOpen(false);
      }}
      aria-current={active ? 'page' : undefined}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
        active ? 'bg-teal-700 text-white shadow-sm' : 'text-slate-700 hover:bg-teal-50 hover:text-teal-900'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  const activeLessonIdx = activeLesson ? lessons.findIndex((l) => l.id === activeLesson.id) : -1;
  const prevLessonBeforeActive = activeLessonIdx > 0 ? lessons[activeLessonIdx - 1] : undefined;
  const nextLessonAfterActive = activeLessonIdx >= 0 ? lessons[activeLessonIdx + 1] : undefined;

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 ${rootClass}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded bg-teal-700 px-3 py-2 text-xs font-bold text-white"
      >
        Skip to main content
      </a>

      <AccessibilityBar
        a11y={a11y}
        onChange={handleA11yChange}
        isOnline={isOnline}
        pendingSyncCount={pendingSyncCount}
        onSyncNow={syncPendingEvents}
        syncing={syncing}
        locale={locale}
        onChangeLocale={handleChangeLocale}
        onOpenSearch={() => setSearchOpen(true)}
        notificationsEnabled={Boolean(user && !isGuest && isOnline)}
        offlineReady={offlineReady}
        preparingOffline={preparingOffline}
        onPrepareFullOffline={handlePrepareFullOffline}
        canInstallPwa={Boolean(deferredInstallPrompt)}
        onInstallPwa={handleInstallPwa}
        onSignOut={handleSignOut}
        signOutLabel={isGuest ? 'Exit Guest' : 'Sign Out'}
        onNavigateTab={(tab) => {
          setActiveLesson(null);
          if (tab === 'projects') setMode('projects');
          else if (tab === 'live') setMode('live');
          else if (tab === 'collaborate') setMode('collaborate');
          else if (tab === 'profile') {
            setMode('learner');
            setLearnerTab('profile');
          }
        }}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        lessons={lessons}
        modules={modules}
        bookmarkedIds={bookmarkedIds}
        placeholder={getLocalePack(locale).searchPlaceholder}
        onSelectLesson={(l) => setActiveLesson(l)}
      />

      <LegalPoliciesModal
        open={legalTab !== null}
        initialTab={legalTab || 'privacy'}
        onClose={() => setLegalTab(null)}
      />

      <OnboardingPlacementModal
        open={placementOpen}
        onClose={() => {
          setPlacementOpen(false);
          try {
            localStorage.setItem('digispark_placement_done', '1');
          } catch {
            // ignore
          }
        }}
        onComplete={async (recommendedPath) => {
          setPlacementOpen(false);
          try {
            localStorage.setItem('digispark_placement_done', '1');
          } catch {
            // ignore
          }
          await handleChangePath(recommendedPath);
          setMode('learner');
          setLearnerTab('paths');
        }}
      />

      {celebration && (
        <ConfettiCelebration
          title={celebration.title}
          subtitle={celebration.subtitle}
          xpEarned={celebration.xp}
          onClose={() => setCelebration(null)}
        />
      )}

      <div className="flex min-h-[calc(100vh-44px)]">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Categorized Collapsible Sidebar Navigation */}
        <aside
          aria-label="Primary navigation"
          className={`no-print hc-surface fixed inset-y-0 left-0 z-40 flex w-68 shrink-0 flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-[46px] lg:h-[calc(100vh-46px)] lg:self-start lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
            <BrandLogo
              size="md"
              subtitle={isGuest ? 'Guest Classroom' : user?.role.toUpperCase()}
            />
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-500 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
            {/* Group 1: Learning */}
            <div>
              <button
                type="button"
                onClick={() => toggleGroup('learn')}
                aria-expanded={openGroups.learn}
                className="mb-1 flex w-full items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                <span>Learning</span>
                {openGroups.learn ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              {openGroups.learn && (
                <div className="space-y-1">
                  {navBtn(mode === 'learner' && learnerTab === 'home', () => { setMode('learner'); setLearnerTab('home'); }, <Home className="h-4 w-4" />, getLocalePack(locale).nav.home)}
                  {navBtn(mode === 'learner' && learnerTab === 'paths', () => { setMode('learner'); setLearnerTab('paths'); }, <Compass className="h-4 w-4" />, getLocalePack(locale).nav.paths)}
                  {navBtn(mode === 'learner' && learnerTab === 'practice', () => { setMode('learner'); setLearnerTab('practice'); }, <Dumbbell className="h-4 w-4" />, getLocalePack(locale).nav.practice)}
                  {navBtn(mode === 'projects', () => setMode('projects'), <FolderKanban className="h-4 w-4" />, getLocalePack(locale).nav.projects)}
                  {navBtn(mode === 'scorm', () => setMode('scorm'), <Package className="h-4 w-4" />, 'SCORM Courses')}
                  {navBtn(mode === 'scams', () => setMode('scams'), <ShieldAlert className="h-4 w-4" />, 'How I Was Scammed')}
                  {navBtn(mode === 'live', () => setMode('live'), <Radio className="h-4 w-4" />, getLocalePack(locale).nav.liveClass)}
                  {navBtn(
                    mode === 'collaborate',
                    () => {
                      setCollabRecipientId(null);
                      setMode('collaborate');
                    },
                    <MessageSquare className="h-4 w-4" />,
                    onlineUsers.length > 0
                      ? `${getLocalePack(locale).nav.collaborate} (${onlineUsers.length})`
                      : getLocalePack(locale).nav.collaborate
                  )}
                </div>
              )}
            </div>

            {/* Group 2: Progress & Offline */}
            <div>
              <button
                type="button"
                onClick={() => toggleGroup('personal')}
                aria-expanded={openGroups.personal}
                className="mb-1 flex w-full items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                <span>Progress & Offline</span>
                {openGroups.personal ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              </button>
              {openGroups.personal && (
                <div className="space-y-1">
                  {navBtn(mode === 'learner' && learnerTab === 'achievements', () => { setMode('learner'); setLearnerTab('achievements'); }, <Award className="h-4 w-4" />, getLocalePack(locale).nav.achievements)}
                  {navBtn(mode === 'learner' && learnerTab === 'downloads', () => { setMode('learner'); setLearnerTab('downloads'); }, <Download className="h-4 w-4" />, `${getLocalePack(locale).nav.downloads} (${downloadedIds.size})`)}
                  {navBtn(mode === 'guardian', () => setMode('guardian'), <HeartHandshake className="h-4 w-4" />, getLocalePack(locale).nav.guardian)}
                  {navBtn(mode === 'learner' && learnerTab === 'profile', () => { setMode('learner'); setLearnerTab('profile'); }, <User className="h-4 w-4" />, getLocalePack(locale).nav.profile)}
                </div>
              )}
            </div>

            {/* Group 3: Teacher Tools */}
            {user && (user.role === 'teacher' || user.role === 'admin') && (
              <div>
                <button
                  type="button"
                  onClick={() => toggleGroup('teaching')}
                  aria-expanded={openGroups.teaching}
                  className="mb-1 flex w-full items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                >
                  <span>Teacher Workspace</span>
                  {openGroups.teaching ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
                {openGroups.teaching && (
                  <div className="space-y-1">
                    {navBtn(mode === 'teacher' && teacherTab === 'classes', () => { setMode('teacher'); setTeacherTab('classes'); }, <Users className="h-4 w-4" />, 'Classes & Codes')}
                    {navBtn(mode === 'teacher' && teacherTab === 'assignments', () => { setMode('teacher'); setTeacherTab('assignments'); }, <ClipboardList className="h-4 w-4" />, 'Assignments')}
                    {navBtn(mode === 'teacher' && teacherTab === 'progress', () => { setMode('teacher'); setTeacherTab('progress'); }, <BarChart3 className="h-4 w-4" />, 'Class Progress')}
                    {navBtn(mode === 'teacher' && teacherTab === 'studio', () => { setMode('teacher'); setTeacherTab('studio'); }, <BookOpen className="h-4 w-4" />, 'Lesson Studio (CRUD)')}
                    {navBtn(mode === 'teacher' && teacherTab === 'resources', () => { setMode('teacher'); setTeacherTab('resources'); }, <FileText className="h-4 w-4" />, 'Printable Guides')}
                  </div>
                )}
              </div>
            )}

            {/* Group 4: Admin CMS & Governance */}
            {user && user.role === 'admin' && (
              <div>
                <button
                  type="button"
                  onClick={() => toggleGroup('admin')}
                  aria-expanded={openGroups.admin}
                  className="mb-1 flex w-full items-center justify-between px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                >
                  <span>Administration</span>
                  {openGroups.admin ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
                {openGroups.admin && (
                  <div className="space-y-1">
                    {navBtn(mode === 'admin' && adminTab === 'content', () => { setMode('admin'); setAdminTab('content'); }, <BookOpen className="h-4 w-4" />, 'Content Library (CMS)')}
                    {navBtn(mode === 'admin' && adminTab === 'users', () => { setMode('admin'); setAdminTab('users'); }, <ShieldCheck className="h-4 w-4" />, 'Users, Consent & Schools')}
                    {navBtn(mode === 'admin' && adminTab === 'reports', () => { setMode('admin'); setAdminTab('reports'); }, <BarChart3 className="h-4 w-4" />, 'Reports & Privacy')}
                    {navBtn(mode === 'admin' && adminTab === 'settings', () => { setMode('admin'); setAdminTab('settings'); }, <Settings className="h-4 w-4" />, 'Audit Log & Settings')}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Shared-Device Safe Sign-Out & Trust Footer */}
          <div className="border-t border-slate-200 p-3 space-y-2">
            <div className="px-2 text-xs">
              <div className="font-bold text-slate-900">{isGuest ? 'Guest Learner' : user?.displayName}</div>
              <div className="text-[11px] text-slate-500">{isGuest ? 'Shared Device Mode' : `@${user?.username}`}</div>
            </div>
            <button
              type="button"
              onClick={() => setPlacementOpen(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-[11px] font-bold text-teal-900 hover:bg-teal-100"
            >
              <Compass className="h-3.5 w-3.5" /> 60-Sec Skill Placement
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out / Switch Profile
            </button>
            <div className="flex flex-wrap justify-center gap-2 pt-1 text-[10px] font-semibold text-slate-500">
              <button type="button" onClick={() => setLegalTab('privacy')} className="hover:text-teal-800 hover:underline">
                Privacy
              </button>
              <span>•</span>
              <button type="button" onClick={() => setLegalTab('terms')} className="hover:text-teal-800 hover:underline">
                Terms
              </button>
              <span>•</span>
              <button type="button" onClick={() => setLegalTab('safety')} className="hover:text-teal-800 hover:underline">
                Child Safety
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex flex-1 flex-col min-w-0">
          <div className="no-print flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-bold text-slate-700"
            >
              <Menu className="h-4 w-4" /> Menu
            </button>
            <BrandLogo size="sm" />
          </div>

          <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
            {offlineToast && (
              <div className="no-print mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
                {offlineToast}
              </div>
            )}
            {!activeLesson && (
              <WelcomeLiveBanner
                user={user}
                isGuest={isGuest}
                locale={locale}
                onlineUsers={onlineUsers}
                availability={availability}
                onToggleAvailability={handleToggleAvailability}
                onOpenCollaborate={(recipientId) => {
                  setCollabRecipientId(recipientId || null);
                  setMode('collaborate');
                }}
                onOpenProfile={() => {
                  setMode('learner');
                  setLearnerTab('profile');
                }}
              />
            )}

            {activeLesson ? (
              <LessonPlayer
                lesson={activeLesson}
                modules={modules}
                lessons={lessons}
                progressMap={progressMap}
                learningPath={learningPath}
                progress={progressMap[activeLesson.id]}
                isDownloaded={downloadedIds.has(activeLesson.id)}
                narrationEnabled={a11y.narrationEnabled}
                isGuest={isGuest}
                locale={locale}
                isBookmarked={bookmarkedIds.has(activeLesson.id)}
                initialNote={notesMap[activeLesson.id] || ''}
                onToggleBookmark={() => handleToggleBookmark(activeLesson.id)}
                onSaveNote={(content) => handleSaveNote(activeLesson.id, content)}
                onSelectLesson={(l) => setActiveLesson(l)}
                onBack={() => setActiveLesson(null)}
                onPrevLesson={prevLessonBeforeActive ? () => setActiveLesson(prevLessonBeforeActive) : undefined}
                onNextLesson={nextLessonAfterActive ? () => setActiveLesson(nextLessonAfterActive) : undefined}
                onToggleDownload={handleToggleDownload}
                onSubmitProgress={handleSubmitProgress}
                onFlagHelp={handleFlagHelp}
              />
            ) : mode === 'collaborate' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Collaboration Hub...</div>}>
                <CollaborationHub
                  user={user}
                  isGuest={isGuest}
                  onlineUsers={onlineUsers}
                  availability={availability}
                  statusText={statusText}
                  initialRecipientId={collabRecipientId}
                  onUpdatePresence={handleUpdatePresence}
                />
              </Suspense>
            ) : mode === 'projects' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Project Sandbox...</div>}>
                <ProjectSandbox user={user} isGuest={isGuest} />
              </Suspense>
            ) : mode === 'scorm' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading SCORM Courses...</div>}>
                <ScormLibraryAndPlayer user={user} isGuest={isGuest} />
              </Suspense>
            ) : mode === 'scams' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Scam Awareness Hub...</div>}>
                <ScamAwarenessHub
                  user={user}
                  isGuest={isGuest}
                  onEarnBonusXp={async (xp, reason) => {
                    setArcadeBonusXp((prev) => prev + xp);
                    setCelebration({ title: 'Scam Busted!', subtitle: reason, xp });
                    if (user && !isGuest && isOnline) {
                      try {
                        const res = await apiRequest<{ arcadeXp: number; currentStreak: number }>('/api/gamification/arcade-xp', {
                          method: 'POST',
                          body: JSON.stringify({ xp, reason }),
                        });
                        setArcadeBonusXp(res.data.arcadeXp);
                        setPersistedStreak(res.data.currentStreak);
                      } catch {
                        // keep optimistic XP
                      }
                    }
                  }}
                />
              </Suspense>
            ) : mode === 'live' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Live Classroom...</div>}>
                <LiveClassroomMode user={user} isGuest={isGuest} lessons={lessons} />
              </Suspense>
            ) : mode === 'guardian' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Guardian Portal...</div>}>
                <GuardianPortal user={user} isGuest={isGuest} />
              </Suspense>
            ) : mode === 'admin' && user?.role === 'admin' ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Administration...</div>}>
                <AdminPortal activeTab={adminTab} modules={modules} onContentMutated={loadCurriculum} />
              </Suspense>
            ) : mode === 'teacher' && (user?.role === 'teacher' || user?.role === 'admin') ? (
              <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading Teacher Workspace...</div>}>
                <TeacherPortal activeTab={teacherTab} user={user} modules={modules} lessons={lessons} onContentMutated={loadCurriculum} />
              </Suspense>
            ) : (
              <LearnerPortal
                activeTab={learnerTab}
                user={user}
                isGuest={isGuest}
                learningPath={learningPath}
                modules={modules}
                lessons={lessons}
                progressMap={progressMap}
                badges={badges}
                certificates={certificates}
                assignments={assignments}
                downloadedIds={downloadedIds}
                arcadeBonusXp={arcadeBonusXp}
                persistedStreak={persistedStreak}
                missedQuestions={missedQuestions}
                onEarnBonusXp={async (xp, reason) => {
                  setArcadeBonusXp((prev) => prev + xp);
                  setCelebration({ title: 'Arcade Victory!', subtitle: reason, xp });
                  if (user && !isGuest && isOnline) {
                    try {
                      const res = await apiRequest<{ arcadeXp: number; currentStreak: number }>('/api/gamification/arcade-xp', {
                        method: 'POST',
                        body: JSON.stringify({ xp, reason }),
                      });
                      setArcadeBonusXp(res.data.arcadeXp);
                      setPersistedStreak(res.data.currentStreak);
                    } catch {
                      // keep optimistic XP
                    }
                  }
                }}
                onResolveMistake={async (questionId) => {
                  setMissedQuestions((prev) => prev.filter((m) => m.question.id !== questionId));
                  setArcadeBonusXp((prev) => prev + 25);
                  if (user && !isGuest && isOnline) {
                    try {
                      await apiRequest('/api/gamification/mistakes/resolve', {
                        method: 'POST',
                        body: JSON.stringify({ questionId }),
                      });
                      await loadProgress(user);
                    } catch {
                      // ignore offline
                    }
                  }
                }}
                onSelectLesson={(l) => setActiveLesson(l)}
                onChangePath={handleChangePath}
                onToggleDownload={handleToggleDownload}
                onDownloadModule={handleDownloadModule}
                onRefreshProgress={async () => {
                  if (user) await loadProgress(user);
                }}
                onNavigateWorkspace={(target) => {
                  if (target === 'paths') {
                    setMode('learner');
                    setLearnerTab('paths');
                  } else if (target === 'practice') {
                    setMode('learner');
                    setLearnerTab('practice');
                  } else {
                    setMode(target);
                  }
                }}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
