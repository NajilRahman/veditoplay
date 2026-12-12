"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  Clock,
  Download,
  FileText,
  Film,
  Folder,
  FolderOpen,
  FolderPlus,
  FolderSync,
  Heart,
  Info,
  LayoutGrid,
  List,
  ListMusic,
  ListPlus,
  Monitor,
  Play,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { VideoThumbnail } from "@/components/explorer/VideoThumbnail";
import { useVedito } from "@/context/VeditoProvider";
import {
  collectDroppedVideos,
  readDirectoryLevel,
  searchDirectoryVideos,
} from "@/lib/file-system";
import { formatDuration, formatFileSize } from "@/lib/video-utils";
import {
  ExplorerSortDirection,
  ExplorerSortField,
  ExplorerViewMode,
} from "@/types/settings";
import {
  ExplorerDirectoryEntry,
  FolderHint,
  SavedFolderRoot,
  VideoItem,
} from "@/types/video";

interface NavLocation {
  mode: "this-pc" | "folder" | "session" | "recent" | "favorites";
  folderId?: string;
  folderName?: string;
  pathSegments: string[];
  dirHandles: FileSystemDirectoryHandle[];
}

type FormatFilter = "all" | "web-native" | "other";

const QUICK_FOLDER_HINTS: Array<{
  hint: FolderHint;
  label: string;
  icon: typeof Film;
}> = [
  { hint: "videos", label: "Videos", icon: Film },
  { hint: "downloads", label: "Downloads", icon: Download },
  { hint: "desktop", label: "Desktop", icon: Monitor },
  { hint: "documents", label: "Documents", icon: FileText },
];

export function FileExplorerWorkspace() {
  const {
    settings,
    fileAccess,
    playlists,
    recent,
    favorites,
    playVideoItem,
    playReference,
    enqueueNext,
    addVideosToPlaylist,
    createPlaylist,
    isFavorite,
    toggleFavorite,
    chooseFolderWithFeedback,
    pushToast,
  } = useVedito();

  const [history, setHistory] = useState<NavLocation[]>([
    { mode: "this-pc", pathSegments: [], dirHandles: [] },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentLoc = history[historyIndex];

  const [directories, setDirectories] = useState<ExplorerDirectoryEntry[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingDir, setLoadingDir] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<VideoItem[] | null>(null);
  const [searching, setSearching] = useState(false);

  const [viewMode, setViewMode] = useState<ExplorerViewMode>(
    settings.files.defaultView
  );
  const [sortField, setSortField] = useState<ExplorerSortField>(
    settings.files.defaultSortField
  );
  const [sortDir, setSortDir] = useState<ExplorerSortDirection>(
    settings.files.defaultSortDirection
  );
  const [formatFilter, setFormatFilter] = useState<FormatFilter>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDragOver, setIsDragOver] = useState(false);
  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false);
  const [pendingHintExplain, setPendingHintExplain] = useState<FolderHint | null>(
    null
  );

  const searchAbortRef = useRef<AbortController | null>(null);

  const pushLocation = useCallback(
    (loc: NavLocation) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, loc];
      });
      setHistoryIndex((idx) => idx + 1);
      setSelectedIds(new Set());
      setSearchQuery("");
      setSearchResults(null);
    },
    [historyIndex]
  );

  const goBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex((i) => i - 1);
      setSelectedIds(new Set());
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex((i) => i + 1);
      setSelectedIds(new Set());
    }
  };

  const goUp = () => {
    if (currentLoc.mode !== "folder") return;
    if (currentLoc.pathSegments.length === 0) {
      pushLocation({ mode: "this-pc", pathSegments: [], dirHandles: [] });
      return;
    }
    pushLocation({
      mode: "folder",
      folderId: currentLoc.folderId,
      folderName: currentLoc.folderName,
      pathSegments: currentLoc.pathSegments.slice(0, -1),
      dirHandles: currentLoc.dirHandles.slice(0, -1),
    });
  };

  const openFolderRoot = useCallback(
    async (folder: SavedFolderRoot) => {
      if (!folder.handle) return;
      if (folder.permission !== "granted") {
        const granted = await fileAccess.reconnectFolder(folder.id);
        if (!granted) return;
      }
      pushLocation({
        mode: "folder",
        folderId: folder.id,
        folderName: folder.name,
        pathSegments: [],
        dirHandles: [folder.handle],
      });
    },
    [fileAccess, pushLocation]
  );

  const handleQuickFolderClick = async (hint: FolderHint) => {
    const existing = fileAccess.folders.find((f) => f.hint === hint);
    if (existing) {
      await openFolderRoot(existing);
      return;
    }
    setPendingHintExplain(hint);
  };

  const confirmQuickFolderAccess = async () => {
    if (!pendingHintExplain) return;
    const hint = pendingHintExplain;
    setPendingHintExplain(null);
    const res = await fileAccess.chooseFolder(hint);
    if (res.status === "granted" && res.folder) {
      pushLocation({
        mode: "folder",
        folderId: res.folder.id,
        folderName: res.folder.name,
        pathSegments: [],
        dirHandles: res.folder.handle ? [res.folder.handle] : [],
      });
    } else if (
      res.status === "fallback" &&
      res.fallbackVideos &&
      res.fallbackVideos.length > 0
    ) {
      pushLocation({ mode: "session", pathSegments: [], dirHandles: [] });
    }
  };

  // Load current folder contents when location changes
  useEffect(() => {
    let cancelled = false;
    async function loadCurrent() {
      if (currentLoc.mode === "folder" && currentLoc.dirHandles.length > 0) {
        setLoadingDir(true);
        try {
          const activeDir =
            currentLoc.dirHandles[currentLoc.dirHandles.length - 1];
          const basePath = currentLoc.pathSegments.join("/");
          const res = await readDirectoryLevel(
            activeDir,
            currentLoc.folderId || "",
            basePath
          );
          if (!cancelled) {
            setDirectories(res.directories);
            setVideos(res.videos);
          }
        } catch {
          if (!cancelled) {
            setDirectories([]);
            setVideos([]);
            pushToast(
              "Unable to read this folder. You may need to reconnect permission.",
              "warning"
            );
          }
        } finally {
          if (!cancelled) setLoadingDir(false);
        }
      } else if (currentLoc.mode === "session") {
        setDirectories([]);
        setVideos(fileAccess.sessionVideos);
      } else {
        setDirectories([]);
        setVideos(fileAccess.sessionVideos);
      }
    }
    loadCurrent();
    return () => {
      cancelled = true;
    };
  }, [
    currentLoc,
    fileAccess.sessionVideos,
    pushToast,
  ]);

  // Debounced recursive search inside authorized folder or local list
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      searchAbortRef.current?.abort();
      setSearchResults(null);
      setSearching(false);
      return;
    }

    if (currentLoc.mode === "folder" && currentLoc.dirHandles.length > 0) {
      const controller = new AbortController();
      searchAbortRef.current?.abort();
      searchAbortRef.current = controller;
      setSearching(true);
      const timer = window.setTimeout(async () => {
        const activeDir =
          currentLoc.dirHandles[currentLoc.dirHandles.length - 1];
        const found = await searchDirectoryVideos(
          activeDir,
          currentLoc.folderId || "",
          q,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setSearchResults(found);
          setSearching(false);
        }
      }, 240);
      return () => {
        window.clearTimeout(timer);
        controller.abort();
      };
    }

    setSearchResults(null);
    setSearching(false);
  }, [currentLoc, searchQuery]);

  const handleMetadataResolved = useCallback(
    (
      videoId: string,
      meta: { duration?: number; thumbnailDataUrl?: string }
    ) => {
      setVideos((prev) =>
        prev.map((v) => (v.id === videoId ? { ...v, ...meta } : v))
      );
    },
    []
  );

  const displayedVideos = useMemo(() => {
    const base =
      searchResults !== null
        ? searchResults
        : videos.filter((v) =>
            searchQuery.trim()
              ? v.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
              : true
          );

    const filtered = base.filter((v) => {
      if (formatFilter === "web-native") {
        return [".mp4", ".webm", ".ogg", ".ogv", ".mov", ".m4v"].includes(
          v.extension
        );
      }
      if (formatFilter === "other") {
        return ![".mp4", ".webm", ".ogg", ".ogv", ".mov", ".m4v"].includes(
          v.extension
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") cmp = a.name.localeCompare(b.name);
      else if (sortField === "size") cmp = a.size - b.size;
      else if (sortField === "date") cmp = a.lastModified - b.lastModified;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [formatFilter, searchQuery, searchResults, sortDir, sortField, videos]);

  const selectedVideos = useMemo(
    () => displayedVideos.filter((v) => selectedIds.has(v.id)),
    [displayedVideos, selectedIds]
  );

  const toggleSelect = (id: string, multi: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(multi ? prev : []);
      if (prev.has(id) && multi) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const { videos: droppedVideos, folders: droppedFolders } =
      await collectDroppedVideos(e.dataTransfer);
    for (const fh of droppedFolders) {
      const root = await fileAccess.registerDroppedFolder(fh);
      if (root) {
        await openFolderRoot(root);
      }
    }
    if (droppedVideos.length > 0) {
      fileAccess.addVideoItemsToSession(droppedVideos);
      pushToast(
        `Added ${droppedVideos.length} video(s) to current session.`,
        "success"
      );
      if (currentLoc.mode === "this-pc" && droppedFolders.length === 0) {
        pushLocation({ mode: "session", pathSegments: [], dirHandles: [] });
      }
    }
  };

  return (
    <div
      className="flex min-h-[calc(100vh-3.5rem)] flex-col md:flex-row"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Explorer Sub-Sidebar (This PC Tree) */}
      <aside className="border-b border-[var(--vp-border)] bg-[var(--vp-secondary)]/60 p-3 md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--vp-text-secondary)]">
            Locations
          </span>
          <button
            type="button"
            onClick={() => chooseFolderWithFeedback("videos")}
            title="Connect Folder"
            aria-label="Connect Folder"
            className="rounded p-1 text-[var(--vp-accent)] hover:bg-[var(--vp-surface)]"
          >
            <FolderPlus className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1 md:flex-col">
          <button
            type="button"
            onClick={() =>
              pushLocation({ mode: "this-pc", pathSegments: [], dirHandles: [] })
            }
            className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              currentLoc.mode === "this-pc"
                ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                : "text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5 shrink-0" />
            <span>This PC</span>
          </button>

          {QUICK_FOLDER_HINTS.map((item) => {
            const Icon = item.icon;
            const connected = fileAccess.folders.find(
              (f) => f.hint === item.hint
            );
            return (
              <button
                key={item.hint}
                type="button"
                onClick={() => handleQuickFolderClick(item.hint)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  connected && currentLoc.folderId === connected.id
                    ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                    : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--vp-accent)]" />
                  <span className="truncate">{item.label}</span>
                </span>
                {connected ? (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      connected.permission === "granted"
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                ) : null}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() =>
              pushLocation({ mode: "session", pathSegments: [], dirHandles: [] })
            }
            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
              currentLoc.mode === "session"
                ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
            }`}
          >
            <span className="flex items-center gap-2">
              <Film className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
              <span>Selected Files</span>
            </span>
            <span className="font-mono text-[10px]">
              {fileAccess.sessionVideos.length}
            </span>
          </button>
        </div>

        {/* Connected Folders List */}
        {fileAccess.folders.length > 0 && (
          <div className="mt-4 hidden border-t border-[var(--vp-border)] pt-3 md:block">
            <div className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--vp-text-secondary)]">
              Authorized Folders
            </div>
            <div className="space-y-1">
              {fileAccess.folders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => openFolderRoot(folder)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs ${
                    currentLoc.folderId === folder.id
                      ? "bg-[var(--vp-surface)] text-[var(--vp-accent)]"
                      : "text-[var(--vp-text)] hover:bg-[var(--vp-surface)]/70"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--vp-accent)]" />
                    <span className="truncate">{folder.name}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quick library links */}
        <div className="mt-4 hidden border-t border-[var(--vp-border)] pt-3 md:block space-y-1">
          <button
            type="button"
            onClick={() =>
              pushLocation({ mode: "recent", pathSegments: [], dirHandles: [] })
            }
            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
              currentLoc.mode === "recent"
                ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Recent ({recent.length})</span>
          </button>
          <button
            type="button"
            onClick={() =>
              pushLocation({
                mode: "favorites",
                pathSegments: [],
                dirHandles: [],
              })
            }
            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
              currentLoc.mode === "favorites"
                ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Favorites ({favorites.length})</span>
          </button>
          <Link
            href="/playlists"
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
          >
            <ListMusic className="h-3.5 w-3.5" />
            <span>Playlists ({playlists.length})</span>
          </Link>
        </div>
      </aside>

      {/* Main Explorer Area */}
      <div className="relative flex flex-1 flex-col min-w-0">
        {isDragOver && (
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center border-2 border-dashed border-[var(--vp-accent)] bg-[var(--vp-bg)]/85 backdrop-blur-xs">
            <FolderOpen className="h-10 w-10 text-[var(--vp-accent)]" />
            <p className="mt-2 text-sm font-semibold text-[var(--vp-text)]">
              Drop videos or a folder here
            </p>
          </div>
        )}

        {/* Explorer Navigation & Address Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--vp-border)] bg-[var(--vp-secondary)] px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goBack}
              disabled={historyIndex === 0}
              aria-label="Back"
              className="rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1.5 text-[var(--vp-text)] disabled:opacity-35 hover:bg-[var(--vp-surface-hover)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goForward}
              disabled={historyIndex >= history.length - 1}
              aria-label="Forward"
              className="rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1.5 text-[var(--vp-text)] disabled:opacity-35 hover:bg-[var(--vp-surface-hover)]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goUp}
              disabled={currentLoc.mode !== "folder"}
              aria-label="Up one level"
              className="rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1.5 text-[var(--vp-text)] disabled:opacity-35 hover:bg-[var(--vp-surface-hover)]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Breadcrumb Bar */}
          <nav
            aria-label="Breadcrumb"
            className="vp-clay-inset flex flex-1 min-w-[180px] items-center gap-1 overflow-x-auto rounded-xl border bg-[var(--vp-bg)] px-3 py-1.5 text-xs"
          >
            <button
              type="button"
              onClick={() =>
                pushLocation({ mode: "this-pc", pathSegments: [], dirHandles: [] })
              }
              className="font-medium text-[var(--vp-text)] hover:text-[var(--vp-accent)] whitespace-nowrap"
            >
              This PC
            </button>
            {currentLoc.mode === "folder" && currentLoc.folderName && (
              <>
                <span className="text-[var(--vp-text-secondary)]">/</span>
                <button
                  type="button"
                  onClick={() =>
                    pushLocation({
                      mode: "folder",
                      folderId: currentLoc.folderId,
                      folderName: currentLoc.folderName,
                      pathSegments: [],
                      dirHandles: currentLoc.dirHandles.slice(0, 1),
                    })
                  }
                  className="font-medium text-[var(--vp-text)] hover:text-[var(--vp-accent)] whitespace-nowrap"
                >
                  {currentLoc.folderName}
                </button>
                {currentLoc.pathSegments.map((seg, i) => (
                  <React.Fragment key={`${seg}-${i}`}>
                    <span className="text-[var(--vp-text-secondary)]">/</span>
                    <button
                      type="button"
                      onClick={() =>
                        pushLocation({
                          mode: "folder",
                          folderId: currentLoc.folderId,
                          folderName: currentLoc.folderName,
                          pathSegments: currentLoc.pathSegments.slice(0, i + 1),
                          dirHandles: currentLoc.dirHandles.slice(0, i + 2),
                        })
                      }
                      className="font-medium text-[var(--vp-text)] hover:text-[var(--vp-accent)] whitespace-nowrap"
                    >
                      {seg}
                    </button>
                  </React.Fragment>
                ))}
              </>
            )}
            {currentLoc.mode === "session" && (
              <>
                <span className="text-[var(--vp-text-secondary)]">/</span>
                <span className="text-[var(--vp-accent)]">Selected Files</span>
              </>
            )}
            {currentLoc.mode === "recent" && (
              <>
                <span className="text-[var(--vp-text-secondary)]">/</span>
                <span className="text-[var(--vp-accent)]">Recent</span>
              </>
            )}
            {currentLoc.mode === "favorites" && (
              <>
                <span className="text-[var(--vp-text-secondary)]">/</span>
                <span className="text-[var(--vp-accent)]">Favorites</span>
              </>
            )}
          </nav>

          {/* Search input */}
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--vp-text-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
              aria-label="Search selected files"
              className="vp-clay-inset w-full rounded-xl border bg-[var(--vp-bg)] py-1.5 pl-8 pr-3 text-xs text-[var(--vp-text)] placeholder:text-[var(--vp-text-secondary)]"
            />
          </div>
        </div>

        {/* Filter, Sort, View & Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--vp-border)] bg-[var(--vp-bg)] px-3 py-2 sm:px-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileAccess.openVideos(true)}
              className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-3 py-1.5 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              Open Files
            </button>
            <button
              type="button"
              onClick={() => chooseFolderWithFeedback("videos")}
              className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
            >
              <FolderPlus className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
              Add Folder
            </button>

            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as FormatFilter)}
              aria-label="Filter video formats"
              className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2.5 py-1.5 text-xs text-[var(--vp-text)]"
            >
              <option value="all">All Videos</option>
              <option value="web-native">Web Native (MP4/WebM/MOV)</option>
              <option value="other">Other Containers (MKV/AVI/...)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <select
                value={sortField}
                onChange={(e) =>
                  setSortField(e.target.value as ExplorerSortField)
                }
                aria-label="Sort videos by"
                className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1.5 text-xs text-[var(--vp-text)]"
              >
                <option value="name">Sort: Name</option>
                <option value="date">Sort: Date</option>
                <option value="size">Sort: Size</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  setSortDir((d) => (d === "asc" ? "desc" : "asc"))
                }
                aria-label="Toggle sort direction"
                title={`Sort ${sortDir === "asc" ? "Ascending" : "Descending"}`}
                className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1.5 text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`rounded-md p-1 ${
                  viewMode === "grid"
                    ? "bg-[var(--vp-accent)] text-[#17191D]"
                    : "text-[var(--vp-text-secondary)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={`rounded-md p-1 ${
                  viewMode === "list"
                    ? "bg-[var(--vp-accent)] text-[#17191D]"
                    : "text-[var(--vp-text-secondary)]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Access / Permission Feedback Banner */}
        {fileAccess.accessMessage && (
          <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-3.5 py-2 text-xs text-[var(--vp-text)]">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-[var(--vp-accent)]" />
              {fileAccess.accessMessage.text}
            </span>
            <button
              type="button"
              onClick={() => fileAccess.setAccessMessage(null)}
              className="text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Selection Action Bar */}
        {selectedVideos.length > 0 && (
          <div className="mx-4 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--vp-accent)]/40 bg-[var(--vp-accent-muted)] px-3.5 py-2 text-xs">
            <span className="font-semibold text-[var(--vp-text)]">
              {selectedVideos.length} selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  playVideoItem(selectedVideos[0], {
                    queue: selectedVideos,
                    navigateToPlayer: true,
                  })
                }
                className="inline-flex items-center gap-1 rounded-md bg-[var(--vp-accent)] px-2.5 py-1 font-semibold text-[#17191D]"
              >
                <Play className="h-3 w-3 fill-current" />
                Play
              </button>
              <button
                type="button"
                onClick={() => selectedVideos.forEach(enqueueNext)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-2.5 py-1 text-[var(--vp-text)]"
              >
                <ListPlus className="h-3.5 w-3.5" />
                Play Next
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPlaylistMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-2.5 py-1 text-[var(--vp-text)]"
                >
                  <ListMusic className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                  Add to Playlist
                </button>
                {playlistMenuOpen && (
                  <div className="absolute right-0 top-8 z-30 w-52 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-1.5 shadow-xl">
                    {playlists.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={async () => {
                          await addVideosToPlaylist(pl.id, selectedVideos);
                          setPlaylistMenuOpen(false);
                        }}
                        className="block w-full truncate rounded px-2.5 py-1.5 text-left text-xs text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
                      >
                        {pl.name}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={async () => {
                        await createPlaylist(
                          `Playlist ${playlists.length + 1}`,
                          selectedVideos
                        );
                        setPlaylistMenuOpen(false);
                      }}
                      className="mt-1 block w-full rounded px-2.5 py-1.5 text-left text-xs font-semibold text-[var(--vp-accent)] hover:bg-[var(--vp-surface)]"
                    >
                      + New Playlist with Selection
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => selectedVideos.forEach((v) => toggleFavorite(v))}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-2.5 py-1 text-[var(--vp-text)]"
              >
                <Heart className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                Favorite
              </button>
            </div>
          </div>
        )}

        {/* Explorer Content Area */}
        <div className="flex-1 p-4 space-y-6">
          {/* Quick Permission Explanation Modal */}
          {pendingHintExplain && (
            <div className="rounded-xl border border-[var(--vp-accent)]/50 bg-[var(--vp-secondary)] p-4 shadow-lg">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vp-accent)]" />
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-[var(--vp-text)]">
                    Connect your {pendingHintExplain} folder
                  </p>
                  <p className="mt-1 text-[var(--vp-text-secondary)] leading-relaxed">
                    Browser security prevents websites from scanning your drives
                    automatically. Clicking Continue opens your device picker
                    starting near{" "}
                    <strong className="capitalize text-[var(--vp-text)]">
                      {pendingHintExplain}
                    </strong>{" "}
                    so you can grant read-only access to the folder you select.
                    Nothing is uploaded.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={confirmQuickFolderAccess}
                      className="rounded-lg bg-[var(--vp-accent)] px-3.5 py-1.5 font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                    >
                      Continue &amp; Choose Folder
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingHintExplain(null)}
                      className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-1.5 text-[var(--vp-text-secondary)]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* THIS PC ROOT VIEW */}
          {currentLoc.mode === "this-pc" && !searchQuery.trim() && (
            <div className="space-y-6">
              <div>
                <h1 className="text-base font-semibold text-[var(--vp-text)]">
                  Authorized Device Locations
                </h1>
                <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
                  Only folders and files you explicitly permit appear here.
                  VeditoPlay cannot silently browse your hard drives.
                </p>

                {fileAccess.folders.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-[var(--vp-border)] bg-[var(--vp-secondary)] p-6 text-center">
                    <FolderOpen className="mx-auto h-9 w-9 text-[var(--vp-accent)]" />
                    <h2 className="mt-3 text-sm font-semibold text-[var(--vp-text)]">
                      No folders connected yet
                    </h2>
                    <p className="mx-auto mt-1 max-w-md text-xs text-[var(--vp-text-secondary)]">
                      Choose a video folder on your device to browse subfolders
                      like Windows Explorer, or open individual video files
                      directly.
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => chooseFolderWithFeedback("videos")}
                        className="inline-flex items-center gap-2 rounded-lg bg-[var(--vp-accent)] px-4 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                      >
                        <FolderPlus className="h-4 w-4" />
                        Choose Video Folder
                      </button>
                      <button
                        type="button"
                        onClick={() => fileAccess.openVideos(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-4 py-2 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                      >
                        <Plus className="h-4 w-4" />
                        Open Video Files
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {fileAccess.folders.map((folder) => (
                      <div
                        key={folder.id}
                        className="vp-clay-card flex flex-col justify-between rounded-2xl border bg-[var(--vp-secondary)] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openFolderRoot(folder)}
                            className="flex items-center gap-3 text-left min-w-0 flex-1"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]">
                              <Folder className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-[var(--vp-text)]">
                                {folder.name}
                              </div>
                              <div className="text-[11px] capitalize text-[var(--vp-text-secondary)]">
                                {folder.permission === "granted"
                                  ? "Permission granted"
                                  : "Permission paused — reconnect required"}
                              </div>
                            </div>
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--vp-border)] pt-2.5 text-xs">
                          {folder.permission === "granted" ? (
                            <button
                              type="button"
                              onClick={() => openFolderRoot(folder)}
                              className="font-medium text-[var(--vp-accent)] hover:underline"
                            >
                              Browse Folder →
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                fileAccess.reconnectFolder(folder.id)
                              }
                              className="inline-flex items-center gap-1 font-medium text-[var(--vp-accent)] hover:underline"
                            >
                              <FolderSync className="h-3.5 w-3.5" />
                              Reconnect Access
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => fileAccess.forgetFolder(folder.id)}
                            className="inline-flex items-center gap-1 text-[var(--vp-text-secondary)] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Forget
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {fileAccess.sessionVideos.length > 0 && (
                <div>
                  <h2 className="mb-2.5 text-sm font-semibold text-[var(--vp-text)]">
                    Opened in This Session ({fileAccess.sessionVideos.length})
                  </h2>
                  <VideoFileCollection
                    videos={displayedVideos}
                    viewMode={viewMode}
                    selectedIds={selectedIds}
                    onSelect={toggleSelect}
                    onDoubleClick={(v) =>
                      playVideoItem(v, {
                        queue: displayedVideos,
                        navigateToPlayer: true,
                      })
                    }
                    onMetadataResolved={handleMetadataResolved}
                    isFavorite={isFavorite}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
              )}
            </div>
          )}

          {/* RECENT / FAVORITES INSIDE EXPLORER */}
          {currentLoc.mode === "recent" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--vp-text)]">
                  Recently Played ({recent.length})
                </h2>
                <Link
                  href="/recent"
                  className="text-xs text-[var(--vp-accent)] hover:underline"
                >
                  Open Full Recent View →
                </Link>
              </div>
              {recent.length === 0 ? (
                <p className="text-xs text-[var(--vp-text-secondary)]">
                  No recently played videos recorded yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {recent.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        playReference(item, {
                          startPosition: item.lastPosition,
                        })
                      }
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-3 text-left hover:border-[var(--vp-accent)]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--vp-text)]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--vp-text-secondary)]">
                          {formatDuration(item.lastPosition)} /{" "}
                          {formatDuration(item.duration)}
                        </p>
                      </div>
                      <Play className="h-4 w-4 shrink-0 text-[var(--vp-accent)]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentLoc.mode === "favorites" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--vp-text)]">
                  Favorites ({favorites.length})
                </h2>
                <Link
                  href="/favorites"
                  className="text-xs text-[var(--vp-accent)] hover:underline"
                >
                  Open Full Favorites View →
                </Link>
              </div>
              {favorites.length === 0 ? (
                <p className="text-xs text-[var(--vp-text-secondary)]">
                  No favorite videos starred yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {favorites.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => playReference(item)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-3 text-left hover:border-[var(--vp-accent)]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--vp-text)]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--vp-text-secondary)]">
                          {formatFileSize(item.size)}
                        </p>
                      </div>
                      <Play className="h-4 w-4 shrink-0 text-[var(--vp-accent)]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* FOLDER OR SESSION VIEW */}
          {(currentLoc.mode === "folder" || currentLoc.mode === "session") && (
            <div className="space-y-4">
              {loadingDir || searching ? (
                <div className="flex items-center gap-2 py-8 text-xs text-[var(--vp-text-secondary)]">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--vp-border)] border-t-[var(--vp-accent)]" />
                  <span>
                    {searching ? "Searching folder..." : "Reading folder..."}
                  </span>
                </div>
              ) : (
                <>
                  {/* Subfolders */}
                  {!searchQuery.trim() && directories.length > 0 && (
                    <div>
                      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--vp-text-secondary)]">
                        Folders ({directories.length})
                      </h2>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                        {directories.map((dir) => (
                          <button
                            key={dir.id}
                            type="button"
                            onDoubleClick={() =>
                              pushLocation({
                                mode: "folder",
                                folderId: dir.folderId,
                                folderName: currentLoc.folderName,
                                pathSegments: [
                                  ...currentLoc.pathSegments,
                                  dir.name,
                                ],
                                dirHandles: [
                                  ...currentLoc.dirHandles,
                                  dir.handle,
                                ],
                              })
                            }
                            onClick={() =>
                              pushLocation({
                                mode: "folder",
                                folderId: dir.folderId,
                                folderName: currentLoc.folderName,
                                pathSegments: [
                                  ...currentLoc.pathSegments,
                                  dir.name,
                                ],
                                dirHandles: [
                                  ...currentLoc.dirHandles,
                                  dir.handle,
                                ],
                              })
                            }
                            className="flex items-center gap-2.5 rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-3 text-left transition-colors hover:border-[var(--vp-accent)]/60 hover:bg-[var(--vp-surface)]"
                          >
                            <Folder className="h-5 w-5 shrink-0 text-[var(--vp-accent)]" />
                            <span className="truncate text-xs font-medium text-[var(--vp-text)]">
                              {dir.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Videos */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--vp-text-secondary)]">
                        Videos ({displayedVideos.length})
                      </h2>
                      <span className="text-[11px] text-[var(--vp-text-secondary)]">
                        Double-click or press Play to watch
                      </span>
                    </div>
                    {displayedVideos.length === 0 ? (
                      <div className="rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-6 text-center text-xs text-[var(--vp-text-secondary)]">
                        No matching video files found in this location.
                      </div>
                    ) : (
                      <VideoFileCollection
                        videos={displayedVideos}
                        viewMode={viewMode}
                        selectedIds={selectedIds}
                        onSelect={toggleSelect}
                        onDoubleClick={(v) =>
                          playVideoItem(v, {
                            queue: displayedVideos,
                            navigateToPlayer: true,
                          })
                        }
                        onMetadataResolved={handleMetadataResolved}
                        isFavorite={isFavorite}
                        onToggleFavorite={toggleFavorite}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface VideoFileCollectionProps {
  videos: VideoItem[];
  viewMode: ExplorerViewMode;
  selectedIds: Set<string>;
  onSelect: (id: string, multi: boolean) => void;
  onDoubleClick: (video: VideoItem) => void;
  onMetadataResolved: (
    videoId: string,
    meta: { duration?: number; thumbnailDataUrl?: string }
  ) => void;
  isFavorite: (videoId: string) => boolean;
  onToggleFavorite: (video: VideoItem) => void;
}

function VideoFileCollection({
  videos,
  viewMode,
  selectedIds,
  onSelect,
  onDoubleClick,
  onMetadataResolved,
  isFavorite,
  onToggleFavorite,
}: VideoFileCollectionProps) {
  if (viewMode === "list") {
    return (
      <div className="overflow-x-auto rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--vp-border)] bg-[var(--vp-surface)] text-[11px] uppercase text-[var(--vp-text-secondary)]">
            <tr>
              <th className="w-8 px-3 py-2.5"></th>
              <th className="px-3 py-2.5">Name</th>
              <th className="px-3 py-2.5">Format</th>
              <th className="px-3 py-2.5">Duration</th>
              <th className="px-3 py-2.5">Size</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--vp-border)]/70">
            {videos.map((v) => {
              const selected = selectedIds.has(v.id);
              const fav = isFavorite(v.id);
              return (
                <tr
                  key={v.id}
                  onClick={(e) => onSelect(v.id, e.ctrlKey || e.metaKey)}
                  onDoubleClick={() => onDoubleClick(v)}
                  className={`cursor-pointer transition-colors ${
                    selected
                      ? "bg-[var(--vp-accent-muted)]"
                      : "hover:bg-[var(--vp-surface)]/70"
                  }`}
                >
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(v.id, true);
                      }}
                      aria-label={`Select ${v.name}`}
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        selected
                          ? "border-[var(--vp-accent)] bg-[var(--vp-accent)] text-[#17191D]"
                          : "border-[var(--vp-border)]"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 stroke-[3]" />}
                    </button>
                  </td>
                  <td className="px-3 py-2 font-medium text-[var(--vp-text)] max-w-[260px] truncate">
                    <div className="flex items-center gap-2">
                      <span className="truncate">{v.name}</span>
                      {v.compatibility !== "likely-supported" && (
                        <span title={v.compatibilityNote}>
                          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[var(--vp-accent)]" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2 uppercase text-[var(--vp-text-secondary)]">
                    {v.extension.replace(".", "") || "video"}
                  </td>
                  <td className="px-3 py-2 font-mono text-[var(--vp-text-secondary)]">
                    {formatDuration(v.duration)}
                  </td>
                  <td className="px-3 py-2 text-[var(--vp-text-secondary)]">
                    {formatFileSize(v.size)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(v);
                        }}
                        aria-label="Toggle Favorite"
                        className="rounded p-1 hover:bg-[var(--vp-surface)]"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            fav
                              ? "fill-[var(--vp-accent)] text-[var(--vp-accent)]"
                              : "text-[var(--vp-text-secondary)]"
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDoubleClick(v);
                        }}
                        className="inline-flex items-center gap-1 rounded bg-[var(--vp-accent)] px-2 py-1 text-[11px] font-semibold text-[#17191D]"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Play
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {videos.map((v) => {
        const selected = selectedIds.has(v.id);
        const fav = isFavorite(v.id);
        return (
          <div
            key={v.id}
            onClick={(e) => onSelect(v.id, e.ctrlKey || e.metaKey)}
            onDoubleClick={() => onDoubleClick(v)}
            className={`vp-clay-card group relative flex flex-col overflow-hidden rounded-2xl border transition-all cursor-pointer ${
              selected
                ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)]"
                : "bg-[var(--vp-secondary)] hover:border-[var(--vp-accent)]/60"
            }`}
          >
            <div className="relative aspect-video w-full">
              <VideoThumbnail
                video={v}
                onMetadataResolved={onMetadataResolved}
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(v.id, true);
                }}
                aria-label={`Select ${v.name}`}
                className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded border transition-opacity ${
                  selected
                    ? "border-[var(--vp-accent)] bg-[var(--vp-accent)] text-[#17191D] opacity-100"
                    : "border-white/50 bg-black/50 opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
                }`}
              >
                {selected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>

              <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white">
                {formatDuration(v.duration)}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDoubleClick(v);
                }}
                aria-label={`Play ${v.name}`}
                className="absolute inset-0 m-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--vp-accent)] text-[#17191D] opacity-90 shadow-lg transition-transform hover:scale-105 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <Play className="h-4 w-4 fill-current ml-0.5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div className="flex items-start justify-between gap-2">
                <p
                  className="line-clamp-2 text-xs font-semibold text-[var(--vp-text)]"
                  title={v.name}
                >
                  {v.name}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(v);
                  }}
                  aria-label="Favorite"
                  className="shrink-0 p-0.5 text-[var(--vp-text-secondary)] hover:text-[var(--vp-accent)]"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      fav ? "fill-[var(--vp-accent)] text-[var(--vp-accent)]" : ""
                    }`}
                  />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--vp-text-secondary)]">
                <span className="rounded bg-[var(--vp-surface)] px-1.5 py-0.5 uppercase">
                  {v.extension.replace(".", "") || "video"}
                </span>
                <span>{formatFileSize(v.size)}</span>
              </div>
              {v.compatibility !== "likely-supported" && (
                <p
                  className="mt-1.5 truncate text-[10px] text-[var(--vp-accent)]"
                  title={v.compatibilityNote}
                >
                  Codec support depends on browser
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
