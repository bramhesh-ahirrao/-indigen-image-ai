
import { GeneratedImage, ProductAnalysis, BrandProfile, Product } from '../types';

const DB_NAME = 'LuminaDB';
const DB_VERSION = 2; // Incremented version for structure changes
const STORES = {
  GALLERY: 'gallery',
  HISTORY: 'history', // New store for session persistence
  SESSION: 'session', 
  KNOWLEDGE: 'knowledge' 
};

// --- INDEXED DB HELPERS ---

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORES.GALLERY)) {
        db.createObjectStore(STORES.GALLERY, { keyPath: 'timestamp' });
      }
      if (!db.objectStoreNames.contains(STORES.HISTORY)) {
        db.createObjectStore(STORES.HISTORY, { keyPath: 'timestamp' });
      }
      if (!db.objectStoreNames.contains(STORES.SESSION)) {
        db.createObjectStore(STORES.SESSION, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.KNOWLEDGE)) {
        db.createObjectStore(STORES.KNOWLEDGE, { keyPath: 'id' });
      }
    };
  });
};

// --- KNOWLEDGE BASE (THE AI BRAIN) ---

export interface AIKnowledge {
    id: string; // 'main'
    mistakes: string[];
    preferences: string[];
}

export const getAIKnowledge = async (): Promise<AIKnowledge> => {
    try {
        const db = await openDB();
        return new Promise((resolve) => {
            const tx = db.transaction(STORES.KNOWLEDGE, 'readonly');
            const store = tx.objectStore(STORES.KNOWLEDGE);
            const req = store.get('main');
            req.onsuccess = () => resolve(req.result || { id: 'main', mistakes: [], preferences: [] });
            req.onerror = () => resolve({ id: 'main', mistakes: [], preferences: [] });
        });
    } catch (e) {
        console.error("DB Error", e);
        return { id: 'main', mistakes: [], preferences: [] };
    }
};

export const learnMistake = async (mistakeDescription: string) => {
    const db = await openDB();
    const knowledge = await getAIKnowledge();
    
    if (!knowledge.mistakes.includes(mistakeDescription)) {
        knowledge.mistakes.push(mistakeDescription);
        const tx = db.transaction(STORES.KNOWLEDGE, 'readwrite');
        tx.objectStore(STORES.KNOWLEDGE).put(knowledge);
        console.log("AI Learned Mistake:", mistakeDescription);
    }
};

export const removeMistake = async (mistake: string) => {
    const db = await openDB();
    const knowledge = await getAIKnowledge();
    const newMistakes = knowledge.mistakes.filter(m => m !== mistake);
    
    if (newMistakes.length !== knowledge.mistakes.length) {
        knowledge.mistakes = newMistakes;
        const tx = db.transaction(STORES.KNOWLEDGE, 'readwrite');
        tx.objectStore(STORES.KNOWLEDGE).put(knowledge);
    }
};

export const resetBrain = async () => {
    const db = await openDB();
    const tx = db.transaction(STORES.KNOWLEDGE, 'readwrite');
    tx.objectStore(STORES.KNOWLEDGE).put({ id: 'main', mistakes: [], preferences: [] });
    return true;
}

// --- GALLERY (SAVED FAVORITES) ---

export const saveToGallery = async (image: GeneratedImage): Promise<boolean> => {
    try {
        const db = await openDB();
        const tx = db.transaction(STORES.GALLERY, 'readwrite');
        const store = tx.objectStore(STORES.GALLERY);
        store.put(image); // Use PUT to upsert
        return new Promise((resolve) => {
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        });
    } catch (e) {
        return false;
    }
};

export const getGallery = async (): Promise<GeneratedImage[]> => {
    try {
        const db = await openDB();
        return new Promise((resolve) => {
            const tx = db.transaction(STORES.GALLERY, 'readonly');
            const store = tx.objectStore(STORES.GALLERY);
            const req = store.getAll();
            req.onsuccess = () => {
                const sorted = (req.result as GeneratedImage[]).sort((a, b) => b.timestamp - a.timestamp);
                resolve(sorted);
            };
            req.onerror = () => resolve([]);
        });
    } catch {
        return [];
    }
};

// --- HISTORY (ALL GENERATIONS - PERSISTENT) ---

export const saveToHistory = async (image: GeneratedImage) => {
    try {
        const db = await openDB();
        const tx = db.transaction(STORES.HISTORY, 'readwrite');
        const store = tx.objectStore(STORES.HISTORY);
        store.add(image);
        
        // Auto-prune history if > 100 images to keep performance high
        const countReq = store.count();
        countReq.onsuccess = () => {
            if (countReq.result > 100) {
               store.openCursor().onsuccess = (cursorEvent) => {
                   const cursor = (cursorEvent.target as IDBRequest).result;
                   if (cursor) {
                       store.delete(cursor.primaryKey); // Delete oldest
                   }
               }
            }
        }
    } catch (e) {
        console.error("History Save Error", e);
    }
};

export const getHistory = async (): Promise<GeneratedImage[]> => {
    try {
        const db = await openDB();
        return new Promise((resolve) => {
            const tx = db.transaction(STORES.HISTORY, 'readonly');
            const store = tx.objectStore(STORES.HISTORY);
            const req = store.getAll();
            req.onsuccess = () => {
                // Sort new to old
                const sorted = (req.result as GeneratedImage[]).sort((a, b) => b.timestamp - a.timestamp);
                resolve(sorted);
            };
            req.onerror = () => resolve([]);
        });
    } catch {
        return [];
    }
};

// --- SESSION MANAGEMENT ---

export interface SessionData {
    id: 'current';
    step: number;
    brand?: BrandProfile;
    product?: Product;
    productImages?: string[];
    config?: any;
}

export const saveSession = async (data: Partial<SessionData>) => {
    try {
        const db = await openDB();
        const current = await loadSession();
        const merged = { ...current, ...data, id: 'current' };
        
        const tx = db.transaction(STORES.SESSION, 'readwrite');
        tx.objectStore(STORES.SESSION).put(merged);
    } catch (e) {
        console.error("Session Save Error", e);
    }
};

export const loadSession = async (): Promise<SessionData | null> => {
    try {
        const db = await openDB();
        return new Promise((resolve) => {
            const tx = db.transaction(STORES.SESSION, 'readonly');
            const store = tx.objectStore(STORES.SESSION);
            const req = store.get('current');
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        });
    } catch {
        return null;
    }
};

export const clearSession = async () => {
    const db = await openDB();
    const tx = db.transaction(STORES.SESSION, 'readwrite');
    tx.objectStore(STORES.SESSION).delete('current');
};
