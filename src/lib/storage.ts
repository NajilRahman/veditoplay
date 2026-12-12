import { Playlist } from "@/types/playlist";
import { AppSettings, DEFAULT_APP_SETTINGS } from "@/types/settings";
import {
  FavoriteVideoEntry,
  FolderHint,
  RecentVideoEntry,
} from "@/types/video";

const DB_NAME = "veditoplay-db";
const DB_VERSION = 1;

const STORE_FOLDERS = "folders";
const STORE_FILE_HANDLES = "fileHandles";
const STORE_PLAYLISTS = "playlists";
const STORE_RECENT = "recent";
const STORE_FAVORITES = "favorites";

const SETTINGS_KEY = "veditoplay:settings:v1";
const WELCOMED_KEY = "veditoplay:welcomed:v1";
const LAST_ROUTE_KEY = "veditoplay:last-route:v1";
const PLAYER_PREFS_KEY = "veditoplay:player-prefs:v1";

export interface StoredFolderRecord {
  id: string;
  name: string;
  hint: FolderHint;
  addedAt: number;
  handle: FileSystemDirectoryHandle;
}

export interface StoredFileHandleRecord {
  id: string;
  name: string;
  folderId?: string;
  relativePath?: string;
  addedAt: number;
  handle: FileSystemFileHandle;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function openDb(): Promise<IDBDatabase | null> {
  if (!isBrowser() || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_FOLDERS)) {
          db.createObjectStore(STORE_FOLDERS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_FILE_HANDLES)) {
          db.createObjectStore(STORE_FILE_HANDLES, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_PLAYLISTS)) {
          db.createObjectStore(STORE_PLAYLISTS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_RECENT)) {
          db.createObjectStore(STORE_RECENT, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_FAVORITES)) {
          db.createObjectStore(STORE_FAVORITES, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) ?? []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function getOneFromStore<T>(
  storeName: string,
  key: string
): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putInStore<T>(storeName: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function deleteFromStore(storeName: string, key: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function clearStore(storeName: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

// Folder handles
export async function loadFolderRecords(): Promise<StoredFolderRecord[]> {
  return getAllFromStore<StoredFolderRecord>(STORE_FOLDERS);
}

export async function saveFolderRecord(
  record: StoredFolderRecord
): Promise<void> {
  return putInStore(STORE_FOLDERS, record);
}

export async function deleteFolderRecord(id: string): Promise<void> {
  return deleteFromStore(STORE_FOLDERS, id);
}

export async function clearFolderRecords(): Promise<void> {
  return clearStore(STORE_FOLDERS);
}

// File handles (reference only — never file bytes)
export async function loadFileHandleRecord(
  id: string
): Promise<StoredFileHandleRecord | null> {
  return getOneFromStore<StoredFileHandleRecord>(STORE_FILE_HANDLES, id);
}

export async function saveFileHandleRecord(
  record: StoredFileHandleRecord
): Promise<void> {
  return putInStore(STORE_FILE_HANDLES, record);
}

export async function clearFileHandleRecords(): Promise<void> {
  return clearStore(STORE_FILE_HANDLES);
}

// Playlists
export async function loadPlaylists(): Promise<Playlist[]> {
  const list = await getAllFromStore<Playlist>(STORE_PLAYLISTS);
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function savePlaylist(playlist: Playlist): Promise<void> {
  return putInStore(STORE_PLAYLISTS, playlist);
}

export async function deletePlaylistRecord(id: string): Promise<void> {
  return deleteFromStore(STORE_PLAYLISTS, id);
}

export async function clearPlaylists(): Promise<void> {
  return clearStore(STORE_PLAYLISTS);
}

// Recent videos
export async function loadRecentVideos(): Promise<RecentVideoEntry[]> {
  const items = await getAllFromStore<RecentVideoEntry>(STORE_RECENT);
  return items.sort((a, b) => b.lastPlayedAt - a.lastPlayedAt);
}

export async function saveRecentVideo(entry: RecentVideoEntry): Promise<void> {
  return putInStore(STORE_RECENT, entry);
}

export async function deleteRecentVideo(id: string): Promise<void> {
  return deleteFromStore(STORE_RECENT, id);
}

export async function clearRecentHistory(): Promise<void> {
  return clearStore(STORE_RECENT);
}

// Favorites
export async function loadFavorites(): Promise<FavoriteVideoEntry[]> {
  const items = await getAllFromStore<FavoriteVideoEntry>(STORE_FAVORITES);
  return items.sort((a, b) => b.addedAt - a.addedAt);
}

export async function saveFavorite(entry: FavoriteVideoEntry): Promise<void> {
  return putInStore(STORE_FAVORITES, entry);
}

export async function deleteFavorite(id: string): Promise<void> {
  return deleteFromStore(STORE_FAVORITES, id);
}

export async function clearFavorites(): Promise<void> {
  return clearStore(STORE_FAVORITES);
}

// LocalStorage preferences
export function loadSettings(): AppSettings {
  if (!isBrowser()) return DEFAULT_APP_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      general: { ...DEFAULT_APP_SETTINGS.general, ...parsed.general },
      player: { ...DEFAULT_APP_SETTINGS.player, ...parsed.player },
      audio: { ...DEFAULT_APP_SETTINGS.audio, ...parsed.audio },
      subtitles: { ...DEFAULT_APP_SETTINGS.subtitles, ...parsed.subtitles },
      files: { ...DEFAULT_APP_SETTINGS.files, ...parsed.files },
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLocalPreferences(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(PLAYER_PREFS_KEY);
    localStorage.removeItem(LAST_ROUTE_KEY);
    localStorage.removeItem(WELCOMED_KEY);
  } catch {
    // Ignore
  }
}

export function getHasWelcomed(): boolean {
  if (!isBrowser()) return false;
  try {
    return localStorage.getItem(WELCOMED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setHasWelcomed(val: boolean): void {
  if (!isBrowser()) return;
  try {
    if (val) localStorage.setItem(WELCOMED_KEY, "1");
    else localStorage.removeItem(WELCOMED_KEY);
  } catch {
    // Ignore
  }
}

export function getLastOpenedRoute(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(LAST_ROUTE_KEY);
  } catch {
    return null;
  }
}

export function setLastOpenedRoute(path: string): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(LAST_ROUTE_KEY, path);
  } catch {
    // Ignore
  }
}

export function loadSavedPlayerRuntimePrefs<T>(fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(PLAYER_PREFS_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function savePlayerRuntimePrefs<T>(value: T): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(PLAYER_PREFS_KEY, JSON.stringify(value));
  } catch {
    // Ignore
  }
}
