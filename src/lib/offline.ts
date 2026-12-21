import type { LessonItem, ModuleItem } from '../../shared/types';

const DB_NAME = 'ict_foundations_offline_v2';
const DB_VERSION = 2;
const STORE_LESSONS = 'offline_lessons';
const STORE_MODULES = 'offline_modules';
const STORE_SYNC_QUEUE = 'sync_queue';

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
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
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
