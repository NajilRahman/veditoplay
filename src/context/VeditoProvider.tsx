"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useFileAccess } from "@/hooks/use-file-access";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useVideoPlayer } from "@/hooks/use-video-player";
import { createVideoItemFromFile } from "@/lib/file-system";
import { getDictionary, UiDictionary } from "@/lib/i18n";
import {
  clearLocalPreferences,
  clearPlaylists,
  clearRecentHistory,
  deleteFavorite,
  deletePlaylistRecord,
  deleteRecentVideo,
  getHasWelcomed,
  loadFavorites,
  loadPlaylists,
  loadRecentVideos,
  loadSettings,
  saveFavorite,
  savePlaylist,
  saveRecentVideo,
  saveSettings,
  setHasWelcomed as persistWelcomed,
  setLastOpenedRoute,
} from "@/lib/storage";
import { Playlist, PlaylistItem, RepeatMode } from "@/types/playlist";
import { AppSettings, AppTheme, DEFAULT_APP_SETTINGS } from "@/types/settings";
import {
  FavoriteVideoEntry,
  FolderHint,
  RecentVideoEntry,
  VideoItem,
} from "@/types/video";

export interface ToastNotice {
  id: string;
  type: "info" | "success" | "warning" | "error";
  message: string;
}

export interface MissingFilePrompt {
  name: string;
  videoId: string;
  folderId?: string;
  reason: "needs-permission" | "missing";
  startPosition?: number;
}

interface VeditoContextValue {
  settings: AppSettings;
  updateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  cycleTheme: () => void;
  t: UiDictionary;
  hasWelcomed: boolean;
  markWelcomed: () => void;
  pwa: ReturnType<typeof usePwaInstall>;
  fileAccess: ReturnType<typeof useFileAccess>;
  player: ReturnType<typeof useVideoPlayer>;
  playlists: Playlist[];
  recent: RecentVideoEntry[];
  favorites: FavoriteVideoEntry[];
  queue: VideoItem[];
  queueIndex: number;
  shuffle: boolean;
  setShuffle: React.Dispatch<React.SetStateAction<boolean>>;
  repeatMode: RepeatMode;
  setRepeatMode: React.Dispatch<React.SetStateAction<RepeatMode>>;
  cycleRepeatMode: () => void;
  toasts: ToastNotice[];
  pushToast: (
    message: string,
    type?: "info" | "success" | "warning" | "error"
  ) => void;
  dismissToast: (id: string) => void;
  missingPrompt: MissingFilePrompt | null;
  setMissingPrompt: React.Dispatch<
    React.SetStateAction<MissingFilePrompt | null>
  >;
  playVideoItem: (
    item: VideoItem,
    options?: {
      queue?: VideoItem[];
      startPosition?: number;
      navigateToPlayer?: boolean;
    }
  ) => Promise<void>;
  playReference: (
    ref: {
      videoId: string;
      name: string;
      extension: string;
      size: number;
      duration?: number;
      folderId?: string;
      relativePath?: string;
      thumbnailDataUrl?: string;
    },
    options?: { startPosition?: number; navigateToPlayer?: boolean }
  ) => Promise<void>;
  playNextInQueue: () => Promise<void>;
  playPreviousInQueue: () => Promise<void>;
  enqueueNext: (item: VideoItem) => void;
  openVideosAndPlay: (multiple?: boolean) => Promise<VideoItem[]>;
  chooseFolderWithFeedback: (hint?: FolderHint) => Promise<void>;
  createPlaylist: (name: string, initialItems?: VideoItem[]) => Promise<Playlist>;
  renamePlaylist: (id: string, name: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addVideosToPlaylist: (playlistId: string, items: VideoItem[]) => Promise<void>;
  removeFromPlaylist: (playlistId: string, itemId: string) => Promise<void>;
  reorderPlaylistItems: (
    playlistId: string,
    fromIndex: number,
    toIndex: number
  ) => Promise<void>;
  playPlaylist: (
    playlistId: string,
    startIndex?: number,
    options?: { shuffle?: boolean }
  ) => Promise<void>;
  isFavorite: (videoId: string) => boolean;
  toggleFavorite: (item: {
    id?: string;
    videoId?: string;
    name: string;
    extension: string;
    size: number;
    duration?: number;
    folderId?: string;
    relativePath?: string;
    thumbnailDataUrl?: string;
    handle?: FileSystemFileHandle;
  }) => Promise<void>;
  clearHistoryData: () => Promise<void>;
  removeRecentEntry: (id: string) => Promise<void>;
  clearPlaylistsData: () => Promise<void>;
  resetPreferencesData: () => void;
  clearSavedFoldersData: () => Promise<void>;
}

const VeditoContext = createContext<VeditoContextValue | null>(null);

export function VeditoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [hasWelcomed, setHasWelcomedState] = useState<boolean>(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recent, setRecent] = useState<RecentVideoEntry[]>([]);
  const [favorites, setFavorites] = useState<FavoriteVideoEntry[]>([]);
  const [queue, setQueue] = useState<VideoItem[]>([]);
  const [queueIndex, setQueueIndex] = useState<number>(-1);
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [missingPrompt, setMissingPrompt] = useState<MissingFilePrompt | null>(
    null
  );

  const pwa = usePwaInstall();
  const fileAccess = useFileAccess();

  const pushToast = useCallback(
    (
      message: string,
      type: "info" | "success" | "warning" | "error" = "info"
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load initial local preferences and IndexedDB library data
  useEffect(() => {
    setSettings(loadSettings());
    setHasWelcomedState(getHasWelcomed());
    loadPlaylists().then(setPlaylists);
    loadRecentVideos().then(setRecent);
    loadFavorites().then(setFavorites);
  }, []);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      settings.general.theme
    );
    document.documentElement.lang = settings.general.language;
  }, [settings.general.language, settings.general.theme]);

  // Remember last opened app route when configured
  useEffect(() => {
    if (!settings.general.rememberLastPage) return;
    if (
      pathname &&
      ["/player", "/files", "/playlists", "/recent", "/favorites", "/settings"].includes(
        pathname
      )
    ) {
      setLastOpenedRoute(pathname);
    }
  }, [pathname, settings.general.rememberLastPage]);

  const updateSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        saveSettings(next);
        return next;
      });
    },
    []
  );

  const cycleTheme = useCallback(() => {
    const order: AppTheme[] = ["dark", "midnight", "light"];
    updateSettings((prev) => {
      const idx = order.indexOf(prev.general.theme);
      const nextTheme = order[(idx + 1) % order.length];
      return {
        ...prev,
        general: { ...prev.general, theme: nextTheme },
      };
    });
  }, [updateSettings]);

  const markWelcomed = useCallback(() => {
    persistWelcomed(true);
    setHasWelcomedState(true);
  }, []);

  const handleSaveProgress = useCallback(
    (video: VideoItem, currentTime: number, dur: number) => {
      if (!settings.general.savePlaybackHistory) return;
      if (!Number.isFinite(currentTime) || !Number.isFinite(dur) || dur <= 0) {
        return;
      }
      const entry: RecentVideoEntry = {
        id: video.id,
        videoId: video.id,
        name: video.name,
        extension: video.extension,
        size: video.size,
        duration: dur,
        lastPosition: currentTime,
        lastPlayedAt: Date.now(),
        folderId: video.folderId,
        relativePath: video.relativePath,
        thumbnailDataUrl: video.thumbnailDataUrl,
        hasHandle: Boolean(video.handle || video.folderId),
      };
      setRecent((prev) => {
        const filtered = prev.filter((r) => r.id !== entry.id);
        return [entry, ...filtered].slice(0, 50);
      });
      saveRecentVideo(entry);
    },
    [settings.general.savePlaybackHistory]
  );

  const player = useVideoPlayer(settings, handleSaveProgress);

  const playVideoItem = useCallback(
    async (
      item: VideoItem,
      options?: {
        queue?: VideoItem[];
        startPosition?: number;
        navigateToPlayer?: boolean;
      }
    ) => {
      const resolved = await fileAccess.resolveVideoFile({
        videoId: item.id,
        name: item.name,
        folderId: item.folderId,
        relativePath: item.relativePath,
        file: item.file,
        handle: item.handle,
      });
      if (!resolved.ok) {
        setMissingPrompt({
          name: item.name,
          videoId: item.id,
          folderId: resolved.folderId ?? item.folderId,
          reason: resolved.reason,
          startPosition: options?.startPosition,
        });
        return;
      }

      const hydratedItem: VideoItem = {
        ...item,
        file: resolved.file,
        handle: resolved.handle ?? item.handle,
      };
      await fileAccess.persistFileHandleIfAvailable(hydratedItem);

      if (options?.queue && options.queue.length > 0) {
        setQueue(options.queue);
        const foundIdx = options.queue.findIndex((q) => q.id === item.id);
        setQueueIndex(foundIdx >= 0 ? foundIdx : 0);
      } else {
        setQueue((prev) => {
          const existingIdx = prev.findIndex((q) => q.id === hydratedItem.id);
          if (existingIdx >= 0) {
            const copy = [...prev];
            copy[existingIdx] = hydratedItem;
            setQueueIndex(existingIdx);
            return copy;
          }
          setQueueIndex(prev.length);
          return [...prev, hydratedItem];
        });
      }

      // Check resume behavior
      let startPos = options?.startPosition;
      let askResumeFrom: number | undefined;
      if (startPos === undefined && settings.general.savePlaybackHistory) {
        const rec = recent.find((r) => r.videoId === item.id);
        if (rec && rec.lastPosition > 5 && rec.duration > 0) {
          const nearEnd = rec.duration - rec.lastPosition < 8;
          if (!nearEnd) {
            if (settings.player.resumeBehavior === "always") {
              startPos = rec.lastPosition;
            } else if (settings.player.resumeBehavior === "ask") {
              askResumeFrom = rec.lastPosition;
            }
          }
        }
      }

      player.loadVideoFile(hydratedItem, resolved.file, {
        startPosition: startPos,
        askResumeFrom,
        autoPlay: true,
      });

      markWelcomed();

      if (options?.navigateToPlayer) {
        router.push("/player");
      }
    },
    [
      fileAccess,
      markWelcomed,
      player,
      recent,
      router,
      settings.general.savePlaybackHistory,
      settings.player.resumeBehavior,
    ]
  );

  const playReference = useCallback(
    async (
      ref: {
        videoId: string;
        name: string;
        extension: string;
        size: number;
        duration?: number;
        folderId?: string;
        relativePath?: string;
        thumbnailDataUrl?: string;
      },
      options?: { startPosition?: number; navigateToPlayer?: boolean }
    ) => {
      const resolved = await fileAccess.resolveVideoFile(ref);
      if (!resolved.ok) {
        setMissingPrompt({
          name: ref.name,
          videoId: ref.videoId,
          folderId: resolved.folderId ?? ref.folderId,
          reason: resolved.reason,
          startPosition: options?.startPosition,
        });
        return;
      }

      const item = createVideoItemFromFile(resolved.file, "fs-handle", {
        id: ref.videoId,
        folderId: ref.folderId,
        relativePath: ref.relativePath,
        handle: resolved.handle,
      });
      item.duration = ref.duration;
      item.thumbnailDataUrl = ref.thumbnailDataUrl;

      await playVideoItem(item, {
        startPosition: options?.startPosition,
        navigateToPlayer: options?.navigateToPlayer ?? true,
      });
    },
    [fileAccess, playVideoItem]
  );

  const playNextInQueue = useCallback(async () => {
    if (queue.length === 0) return;

    if (repeatMode === "one" && queueIndex >= 0 && queue[queueIndex]) {
      player.seekTo(0);
      await player.togglePlay();
      return;
    }

    let nextIdx = -1;
    if (shuffle && queue.length > 1) {
      const candidates = queue
        .map((_, idx) => idx)
        .filter((idx) => idx !== queueIndex);
      nextIdx = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (queueIndex + 1 < queue.length) {
      nextIdx = queueIndex + 1;
    } else if (repeatMode === "all") {
      nextIdx = 0;
    }

    if (nextIdx >= 0 && queue[nextIdx]) {
      setQueueIndex(nextIdx);
      await playVideoItem(queue[nextIdx]);
    }
  }, [playVideoItem, player, queue, queueIndex, repeatMode, shuffle]);

  const playPreviousInQueue = useCallback(async () => {
    if (queue.length === 0) return;
    if (player.currentTime > 3) {
      player.seekTo(0);
      return;
    }
    const prevIdx =
      queueIndex > 0
        ? queueIndex - 1
        : repeatMode === "all"
          ? queue.length - 1
          : 0;
    if (queue[prevIdx]) {
      setQueueIndex(prevIdx);
      await playVideoItem(queue[prevIdx]);
    }
  }, [playVideoItem, player, queue, queueIndex, repeatMode]);

  const enqueueNext = useCallback(
    (item: VideoItem) => {
      setQueue((prev) => {
        const filtered = prev.filter((v) => v.id !== item.id);
        const insertAt = Math.min(filtered.length, Math.max(0, queueIndex + 1));
        const next = [...filtered];
        next.splice(insertAt, 0, item);
        return next;
      });
      pushToast(`Queued "${item.name}" to play next.`, "success");
    },
    [pushToast, queueIndex]
  );

  const openVideosAndPlay = useCallback(
    async (multiple = true) => {
      const items = await fileAccess.openVideos(multiple);
      if (items.length > 0) {
        markWelcomed();
        await playVideoItem(items[0], {
          queue: items,
          navigateToPlayer: true,
        });
      }
      return items;
    },
    [fileAccess, markWelcomed, playVideoItem]
  );

  const chooseFolderWithFeedback = useCallback(
    async (hint: FolderHint = "videos") => {
      const res = await fileAccess.chooseFolder(hint);
      if (res.status === "granted" && res.folder) {
        markWelcomed();
        pushToast(`Connected folder "${res.folder.name}".`, "success");
      } else if (
        res.status === "fallback" &&
        res.fallbackVideos &&
        res.fallbackVideos.length > 0
      ) {
        markWelcomed();
        pushToast(
          `Loaded ${res.fallbackVideos.length} video(s) from folder.`,
          "success"
        );
      }
    },
    [fileAccess, markWelcomed, pushToast]
  );

  const cycleRepeatMode = useCallback(() => {
    const order: RepeatMode[] = ["off", "all", "one"];
    setRepeatMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, []);

  // Playlist operations
  const createPlaylist = useCallback(
    async (name: string, initialItems: VideoItem[] = []) => {
      const now = Date.now();
      const items: PlaylistItem[] = initialItems.map((v) => ({
        id: `pli:${now}:${Math.random().toString(36).slice(2, 8)}`,
        videoId: v.id,
        name: v.name,
        extension: v.extension,
        size: v.size,
        duration: v.duration,
        folderId: v.folderId,
        relativePath: v.relativePath,
        thumbnailDataUrl: v.thumbnailDataUrl,
        addedAt: now,
        hasHandle: Boolean(v.handle || v.folderId),
      }));
      const playlist: Playlist = {
        id: `pl:${now}:${Math.random().toString(36).slice(2, 7)}`,
        name: name.trim() || "Untitled Playlist",
        createdAt: now,
        updatedAt: now,
        items,
      };
      await savePlaylist(playlist);
      setPlaylists((prev) => [playlist, ...prev]);
      pushToast(`Created playlist "${playlist.name}".`, "success");
      return playlist;
    },
    [pushToast]
  );

  const renamePlaylist = useCallback(async (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlaylists((prev) => {
      const updated = prev.map((pl) => {
        if (pl.id !== id) return pl;
        const next = { ...pl, name: trimmed, updatedAt: Date.now() };
        savePlaylist(next);
        return next;
      });
      return updated;
    });
  }, []);

  const deletePlaylist = useCallback(
    async (id: string) => {
      await deletePlaylistRecord(id);
      setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
      pushToast("Playlist deleted.", "info");
    },
    [pushToast]
  );

  const addVideosToPlaylist = useCallback(
    async (playlistId: string, items: VideoItem[]) => {
      if (items.length === 0) return;
      for (const item of items) {
        await fileAccess.persistFileHandleIfAvailable(item);
      }
      const now = Date.now();
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const existingIds = new Set(pl.items.map((i) => i.videoId));
          const additions: PlaylistItem[] = items
            .filter((v) => !existingIds.has(v.id))
            .map((v) => ({
              id: `pli:${now}:${Math.random().toString(36).slice(2, 8)}`,
              videoId: v.id,
              name: v.name,
              extension: v.extension,
              size: v.size,
              duration: v.duration,
              folderId: v.folderId,
              relativePath: v.relativePath,
              thumbnailDataUrl: v.thumbnailDataUrl,
              addedAt: now,
              hasHandle: Boolean(v.handle || v.folderId),
            }));
          const next: Playlist = {
            ...pl,
            updatedAt: now,
            items: [...pl.items, ...additions],
          };
          savePlaylist(next);
          return next;
        })
      );
      pushToast(`Added ${items.length} video(s) to playlist.`, "success");
    },
    [fileAccess, pushToast]
  );

  const removeFromPlaylist = useCallback(
    async (playlistId: string, itemId: string) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const next: Playlist = {
            ...pl,
            updatedAt: Date.now(),
            items: pl.items.filter((i) => i.id !== itemId),
          };
          savePlaylist(next);
          return next;
        })
      );
    },
    []
  );

  const reorderPlaylistItems = useCallback(
    async (playlistId: string, fromIndex: number, toIndex: number) => {
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= pl.items.length ||
            toIndex >= pl.items.length ||
            fromIndex === toIndex
          ) {
            return pl;
          }
          const copy = [...pl.items];
          const [moved] = copy.splice(fromIndex, 1);
          copy.splice(toIndex, 0, moved);
          const next = { ...pl, updatedAt: Date.now(), items: copy };
          savePlaylist(next);
          return next;
        })
      );
    },
    []
  );

  const playPlaylist = useCallback(
    async (
      playlistId: string,
      startIndex = 0,
      options?: { shuffle?: boolean }
    ) => {
      const playlist = playlists.find((p) => p.id === playlistId);
      if (!playlist || playlist.items.length === 0) {
        pushToast("This playlist has no videos yet.", "warning");
        return;
      }

      if (options?.shuffle) {
        setShuffle(true);
      }

      const resolvedQueue: VideoItem[] = playlist.items.map((pi) => {
        const sessionMatch = fileAccess.sessionVideos.find(
          (s) => s.id === pi.videoId
        );
        if (sessionMatch) return sessionMatch;
        return {
          id: pi.videoId,
          name: pi.name,
          extension: pi.extension,
          size: pi.size,
          lastModified: pi.addedAt,
          mimeType: "",
          duration: pi.duration,
          thumbnailDataUrl: pi.thumbnailDataUrl,
          sourceType: "fs-handle",
          folderId: pi.folderId,
          relativePath: pi.relativePath,
          compatibility: "likely-supported",
        };
      });

      const targetItem =
        resolvedQueue[
          Math.max(0, Math.min(startIndex, resolvedQueue.length - 1))
        ];
      await playVideoItem(targetItem, {
        queue: resolvedQueue,
        navigateToPlayer: true,
      });
    },
    [fileAccess.sessionVideos, playVideoItem, playlists, pushToast]
  );

  const isFavorite = useCallback(
    (videoId: string) => favorites.some((f) => f.videoId === videoId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (item: {
      id?: string;
      videoId?: string;
      name: string;
      extension: string;
      size: number;
      duration?: number;
      folderId?: string;
      relativePath?: string;
      thumbnailDataUrl?: string;
      handle?: FileSystemFileHandle;
    }) => {
      const vidId = item.videoId ?? item.id ?? "";
      if (!vidId) return;
      const existing = favorites.find((f) => f.videoId === vidId);
      if (existing) {
        await deleteFavorite(existing.id);
        setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
        pushToast(`Removed "${item.name}" from Favorites.`, "info");
      } else {
        if (item.handle) {
          await fileAccess.persistFileHandleIfAvailable({
            id: vidId,
            name: item.name,
            extension: item.extension,
            size: item.size,
            lastModified: Date.now(),
            mimeType: "",
            sourceType: "fs-handle",
            folderId: item.folderId,
            relativePath: item.relativePath,
            handle: item.handle,
            compatibility: "likely-supported",
          });
        }
        const entry: FavoriteVideoEntry = {
          id: vidId,
          videoId: vidId,
          name: item.name,
          extension: item.extension,
          size: item.size,
          duration: item.duration,
          addedAt: Date.now(),
          folderId: item.folderId,
          relativePath: item.relativePath,
          thumbnailDataUrl: item.thumbnailDataUrl,
          hasHandle: Boolean(item.handle || item.folderId),
        };
        await saveFavorite(entry);
        setFavorites((prev) => [entry, ...prev]);
        pushToast(`Added "${item.name}" to Favorites.`, "success");
      }
    },
    [favorites, fileAccess, pushToast]
  );

  const clearHistoryData = useCallback(async () => {
    await clearRecentHistory();
    setRecent([]);
    pushToast("Playback history cleared.", "info");
  }, [pushToast]);

  const removeRecentEntry = useCallback(async (id: string) => {
    await deleteRecentVideo(id);
    setRecent((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const clearPlaylistsData = useCallback(async () => {
    await clearPlaylists();
    setPlaylists([]);
    pushToast("All playlists cleared.", "info");
  }, [pushToast]);

  const resetPreferencesData = useCallback(() => {
    clearLocalPreferences();
    setSettings(DEFAULT_APP_SETTINGS);
    pushToast("Local preferences reset to defaults.", "info");
  }, [pushToast]);

  const clearSavedFoldersData = useCallback(async () => {
    await fileAccess.forgetAllFolders();
    pushToast("All saved folder handles removed.", "info");
  }, [fileAccess, pushToast]);

  const t = useMemo(
    () => getDictionary(settings.general.language),
    [settings.general.language]
  );

  const value: VeditoContextValue = {
    settings,
    updateSettings,
    cycleTheme,
    t,
    hasWelcomed,
    markWelcomed,
    pwa,
    fileAccess,
    player,
    playlists,
    recent,
    favorites,
    queue,
    queueIndex,
    shuffle,
    setShuffle,
    repeatMode,
    setRepeatMode,
    cycleRepeatMode,
    toasts,
    pushToast,
    dismissToast,
    missingPrompt,
    setMissingPrompt,
    playVideoItem,
    playReference,
    playNextInQueue,
    playPreviousInQueue,
    enqueueNext,
    openVideosAndPlay,
    chooseFolderWithFeedback,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addVideosToPlaylist,
    removeFromPlaylist,
    reorderPlaylistItems,
    playPlaylist,
    isFavorite,
    toggleFavorite,
    clearHistoryData,
    removeRecentEntry,
    clearPlaylistsData,
    resetPreferencesData,
    clearSavedFoldersData,
  };

  return (
    <VeditoContext.Provider value={value}>{children}</VeditoContext.Provider>
  );
}

export function useVedito(): VeditoContextValue {
  const ctx = useContext(VeditoContext);
  if (!ctx) {
    throw new Error("useVedito must be used inside VeditoProvider");
  }
  return ctx;
}
