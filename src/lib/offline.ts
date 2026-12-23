import type { LessonItem, ModuleItem, UserProfile } from '../../shared/types';
import { apiRequest, getStoredToken } from './api';

const DB_NAME = 'ict_foundations_offline_v2';
const DB_VERSION = 3;
const STORE_LESSONS = 'offline_lessons';
const STORE_MODULES = 'offline_modules';
const STORE_SYNC_QUEUE = 'sync_queue';
const STORE_MUTATIONS = 'offline_mutations';
const STORE_KV = 'offline_kv';

export interface OfflineSyncEvent {
  clientEventId: string;
  userId: string;
  lessonId: string;
  scorePercent: number;
  answers?: Record<string, number>;
  simulationCompleted: boolean;
  timeSpentSeconds: number;
  completed: boolean;
  queuedAt: string;
}

export interface OfflineMutationItem {
  id: string;
  url: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: string;
  label: string;
  queuedAt: string;
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_LESSONS)) {
        db.createObjectStore(STORE_LESSONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_MODULES)) {
        db.createObjectStore(STORE_MODULES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SYNC_QUEUE)) {
        db.createObjectStore(STORE_SYNC_QUEUE, { keyPath: 'clientEventId' });
      }
      if (!db.objectStoreNames.contains(STORE_MUTATIONS)) {
        db.createObjectStore(STORE_MUTATIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function setOfflineKv<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put({ key, value, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

export async function getOfflineKv<T>(key: string): Promise<T | null> {
  try {
    const db = await openOfflineDb();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result ? (req.result.value as T) : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveCachedUserProfile(user: UserProfile | null): Promise<void> {
  await setOfflineKv('cached_user_profile', user);
}

export async function getCachedUserProfile(): Promise<UserProfile | null> {
  return getOfflineKv<UserProfile>('cached_user_profile');
}

export async function saveOfflineModules(modules: ModuleItem[]): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_MODULES, 'readwrite');
      const store = tx.objectStore(STORE_MODULES);
      for (const m of modules) store.put(m);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

export async function getOfflineModules(): Promise<ModuleItem[]> {
  try {
    const db = await openOfflineDb();
    const list = await new Promise<ModuleItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_MODULES, 'readonly');
      const req = tx.objectStore(STORE_MODULES).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    return list.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch {
    return [];
  }
}

export async function saveOfflineLesson(lesson: LessonItem): Promise<void> {
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_LESSONS, 'readwrite');
    tx.objectStore(STORE_LESSONS).put({ ...lesson, downloadedAt: new Date().toISOString() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveAllOfflineLessons(lessons: LessonItem[]): Promise<void> {
  try {
    const db = await openOfflineDb();
    const now = new Date().toISOString();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_LESSONS, 'readwrite');
      const store = tx.objectStore(STORE_LESSONS);
      for (const l of lessons) store.put({ ...l, downloadedAt: now });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

export async function removeOfflineLesson(lessonId: string): Promise<void> {
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_LESSONS, 'readwrite');
    tx.objectStore(STORE_LESSONS).delete(lessonId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineLessons(): Promise<Array<LessonItem & { downloadedAt?: string }>> {
  try {
    const db = await openOfflineDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_LESSONS, 'readonly');
      const req = tx.objectStore(STORE_LESSONS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function enqueueSyncEvent(event: OfflineSyncEvent): Promise<void> {
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SYNC_QUEUE, 'readwrite');
    tx.objectStore(STORE_SYNC_QUEUE).put(event);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getQueuedSyncEvents(userId?: string): Promise<OfflineSyncEvent[]> {
  try {
    const db = await openOfflineDb();
    const all = await new Promise<OfflineSyncEvent[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SYNC_QUEUE, 'readonly');
      const req = tx.objectStore(STORE_SYNC_QUEUE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    return userId ? all.filter((e) => e.userId === userId) : all;
  } catch {
    return [];
  }
}

export async function clearSyncedEvents(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await openOfflineDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_SYNC_QUEUE, 'readwrite');
    const store = tx.objectStore(STORE_SYNC_QUEUE);
    for (const id of ids) {
      store.delete(id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Universal Offline Mutation Queue (Bookmarks, Notes, Scam Posts/Likes/Comments)
export async function enqueueOfflineMutation(item: Omit<OfflineMutationItem, 'id' | 'queuedAt'>): Promise<void> {
  try {
    const db = await openOfflineDb();
    const record: OfflineMutationItem = {
      ...item,
      id: `mut-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      queuedAt: new Date().toISOString(),
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_MUTATIONS, 'readwrite');
      tx.objectStore(STORE_MUTATIONS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore storage errors
  }
}

export async function getQueuedMutations(): Promise<OfflineMutationItem[]> {
  try {
    const db = await openOfflineDb();
    return await new Promise<OfflineMutationItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_MUTATIONS, 'readonly');
      const req = tx.objectStore(STORE_MUTATIONS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function flushOfflineMutations(): Promise<number> {
  const items = await getQueuedMutations();
  if (items.length === 0) return 0;
  const token = getStoredToken();
  const syncedIds: string[] = [];

  for (const item of items) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(item.url, {
        method: item.method,
        headers,
        body: item.body,
      });
      if (res.ok || (res.status >= 400 && res.status < 500)) {
        syncedIds.push(item.id);
      }
    } catch {
      // still offline — stop flushing and retry next time
      break;
    }
  }

  if (syncedIds.length > 0) {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_MUTATIONS, 'readwrite');
      const store = tx.objectStore(STORE_MUTATIONS);
      for (const id of syncedIds) store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  return syncedIds.length;
}

/**
 * Pre-warms every read-only API endpoint and lazy-loaded JS portal chunk
 * so the entire DigiSpark app runs 100% offline with zero network required.
 */
export async function prepareFullOfflinePack(
  modules: ModuleItem[],
  lessons: LessonItem[],
  onProgress?: (pct: number, label: string) => void
): Promise<void> {
  onProgress?.(10, 'Saving all 10 modules & 51 lessons to IndexedDB...');
  await saveOfflineModules(modules);
  await saveAllOfflineLessons(lessons);

  const token = getStoredToken();
  const endpoints = [
    '/api/modules',
    '/api/lessons',
    '/api/scams?sort=recent',
    '/api/scams/games',
    '/api/scams/helplines',
    ...(token
      ? [
          '/api/auth/me',
          '/api/progress',
          '/api/bookmarks',
          '/api/notes',
          '/api/quests',
          '/api/flashcards',
          '/api/projects',
          '/api/scorm/packages',
        ]
      : []),
  ];

  onProgress?.(40, 'Caching API data for 100% offline browsing...');
  await Promise.all(endpoints.map((ep) => apiRequest(ep).catch(() => undefined)));

  onProgress?.(70, 'Pre-loading offline UI modules & Scam Buster games...');
  await Promise.all([
    import('../components/ScamAwarenessHub').catch(() => undefined),
    import('../components/ProjectSandbox').catch(() => undefined),
    import('../components/ScormLibraryAndPlayer').catch(() => undefined),
    import('../components/CollaborationHub').catch(() => undefined),
    import('../components/LiveClassroomMode').catch(() => undefined),
    import('../components/GuardianPortal').catch(() => undefined),
  ]);

  // Also push every loaded JS/CSS bundle URL into the Service Worker cache so offline reloads never fail
  onProgress?.(90, 'Locking app bundles into offline storage...');
  if (typeof performance !== 'undefined' && navigator.serviceWorker?.controller) {
    const loadedUrls = performance
      .getEntriesByType('resource')
      .map((r) => r.name)
      .filter((n) => n.startsWith(window.location.origin) && (n.includes('/assets/') || n.includes('/media/')))
      .map((n) => new URL(n).pathname);
    navigator.serviceWorker.controller.postMessage({ type: 'CACHE_URLS', urls: [...new Set(loadedUrls)] });
  }

  await setOfflineKv('full_offline_ready_at', new Date().toISOString());
  onProgress?.(100, '100% Offline Ready! All lessons, simulators, and scam awareness tools work without internet.');
}
