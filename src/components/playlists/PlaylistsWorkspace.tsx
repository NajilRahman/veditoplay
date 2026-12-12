"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  GripVertical,
  Heart,
  ListMusic,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Shuffle,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import { formatDuration, formatFileSize } from "@/lib/video-utils";

export function PlaylistsWorkspace() {
  const {
    playlists,
    fileAccess,
    shuffle,
    setShuffle,
    repeatMode,
    cycleRepeatMode,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addVideosToPlaylist,
    removeFromPlaylist,
    reorderPlaylistItems,
    playPlaylist,
    playReference,
    isFavorite,
    toggleFavorite,
  } = useVedito();

  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
    null
  );
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const activePlaylist =
    playlists.find((p) => p.id === selectedPlaylistId) ?? playlists[0] ?? null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await createPlaylist(
      newName.trim() || `Playlist ${playlists.length + 1}`
    );
    setSelectedPlaylistId(created.id);
    setNewName("");
  };

  const handleAddFiles = async () => {
    if (!activePlaylist) return;
    const picked = await fileAccess.openVideos(true);
    if (picked.length > 0) {
      await addVideosToPlaylist(activePlaylist.id, picked);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--vp-text)]">Playlists</h1>
          <p className="text-xs text-[var(--vp-text-secondary)]">
            Stored locally in IndexedDB using file references — videos are never
            duplicated or uploaded.
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            aria-label="New playlist name"
            className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-3 py-2 text-xs text-[var(--vp-text)] placeholder:text-[var(--vp-text-secondary)]"
          />
          <button
            type="submit"
            className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-3.5 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
          >
            <Plus className="h-4 w-4" />
            Create
          </button>
        </form>
      </div>

      {playlists.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--vp-border)] bg-[var(--vp-secondary)] p-8 text-center">
          <ListMusic className="mx-auto h-10 w-10 text-[var(--vp-accent)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--vp-text)]">
            No playlists created yet
          </h2>
          <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
            Create a playlist above to organize local videos, reorder items, and
            play queues with shuffle or repeat.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Playlist List */}
          <div className="space-y-2 lg:col-span-4">
            {playlists.map((pl) => {
              const active = activePlaylist?.id === pl.id;
              return (
                <div
                  key={pl.id}
                  className={`vp-clay-card rounded-2xl border p-3.5 transition-all ${
                    active
                      ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)]"
                      : "bg-[var(--vp-secondary)] hover:bg-[var(--vp-surface)]"
                  }`}
                >
                  {editingId === pl.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={async (e) => {
                          if (e.key === "Enter") {
                            await renamePlaylist(pl.id, editValue);
                            setEditingId(null);
                          }
                        }}
                        autoFocus
                        className="flex-1 rounded border border-[var(--vp-border)] bg-[var(--vp-bg)] px-2 py-1 text-xs text-[var(--vp-text)]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await renamePlaylist(pl.id, editValue);
                          setEditingId(null);
                        }}
                        className="rounded bg-[var(--vp-accent)] px-2.5 py-1 text-xs font-semibold text-[#17191D]"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedPlaylistId(pl.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-sm font-semibold text-[var(--vp-text)]">
                          {pl.name}
                        </div>
                        <div className="text-[11px] text-[var(--vp-text-secondary)]">
                          {pl.items.length} video
                          {pl.items.length === 1 ? "" : "s"}
                        </div>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(pl.id);
                            setEditValue(pl.name);
                          }}
                          aria-label={`Rename ${pl.name}`}
                          className="rounded p-1.5 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePlaylist(pl.id)}
                          aria-label={`Delete ${pl.name}`}
                          className="rounded p-1.5 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Active Playlist Details */}
          {activePlaylist && (
            <div className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-5 lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vp-border)] pb-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--vp-text)]">
                    {activePlaylist.name}
                  </h2>
                  <p className="text-xs text-[var(--vp-text-secondary)]">
                    {activePlaylist.items.length} items • Drag rows or use
                    arrows to reorder
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playPlaylist(activePlaylist.id, 0)}
                    disabled={activePlaylist.items.length === 0}
                    className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-3.5 py-2 text-xs font-semibold text-[#17191D] disabled:opacity-40 hover:bg-[var(--vp-accent-hover)]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play All
                  </button>

                  <button
                    type="button"
                    onClick={() => setShuffle((s) => !s)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                      shuffle
                        ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                        : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                    }`}
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Shuffle
                  </button>

                  <button
                    type="button"
                    onClick={cycleRepeatMode}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium capitalize ${
                      repeatMode !== "off"
                        ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                        : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                    }`}
                  >
                    {repeatMode === "one" ? (
                      <Repeat1 className="h-3.5 w-3.5" />
                    ) : (
                      <Repeat className="h-3.5 w-3.5" />
                    )}
                    Repeat: {repeatMode}
                  </button>

                  <button
                    type="button"
                    onClick={handleAddFiles}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                    Add Videos
                  </button>
                </div>
              </div>

              {activePlaylist.items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--vp-border)] p-6 text-center text-xs text-[var(--vp-text-secondary)]">
                  This playlist is empty. Click &ldquo;Add Videos&rdquo; or
                  select videos in Files (This PC) to add them here.
                </div>
              ) : (
                <div className="space-y-2">
                  {activePlaylist.items.map((item, idx) => {
                    const fav = isFavorite(item.videoId);
                    const inSession = fileAccess.sessionVideos.some(
                      (s) => s.id === item.videoId
                    );
                    const accessible = item.hasHandle || inSession;
                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIndex !== null && dragIndex !== idx) {
                            reorderPlaylistItems(
                              activePlaylist.id,
                              dragIndex,
                              idx
                            );
                          }
                          setDragIndex(null);
                        }}
                        className="vp-clay-inset flex items-center justify-between gap-3 rounded-xl border bg-[var(--vp-bg)] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-[var(--vp-text-secondary)]" />
                          <span className="w-5 font-mono text-xs text-[var(--vp-text-secondary)]">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-semibold text-[var(--vp-text)]">
                                {item.name}
                              </span>
                              {!accessible && (
                                <span
                                  title="Needs file reconnection or locate"
                                  className="inline-flex items-center gap-1 rounded bg-[var(--vp-accent-muted)] px-1.5 py-0.5 text-[10px] text-[var(--vp-accent)]"
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  Reconnect
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--vp-text-secondary)]">
                              {item.extension.replace(".", "").toUpperCase()} •{" "}
                              {formatFileSize(item.size)} •{" "}
                              {formatDuration(item.duration)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              reorderPlaylistItems(
                                activePlaylist.id,
                                idx,
                                idx - 1
                              )
                            }
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="rounded p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              reorderPlaylistItems(
                                activePlaylist.id,
                                idx,
                                idx + 1
                              )
                            }
                            disabled={idx === activePlaylist.items.length - 1}
                            aria-label="Move down"
                            className="rounded p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item)}
                            aria-label="Favorite"
                            className="rounded p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)]"
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                fav
                                  ? "fill-[var(--vp-accent)] text-[var(--vp-accent)]"
                                  : ""
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              playPlaylist(activePlaylist.id, idx)
                            }
                            aria-label={`Play ${item.name}`}
                            className="inline-flex items-center gap-1 rounded bg-[var(--vp-accent)] px-2.5 py-1 text-[11px] font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            Play
                          </button>
                          {!accessible && (
                            <button
                              type="button"
                              onClick={() => playReference(item)}
                              className="rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 text-[11px] text-[var(--vp-text)]"
                            >
                              Locate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              removeFromPlaylist(activePlaylist.id, item.id)
                            }
                            aria-label={`Remove ${item.name}`}
                            className="rounded p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
