"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ListMusic, Play, Trash2 } from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import { formatDuration, formatFileSize } from "@/lib/video-utils";

export function FavoritesWorkspace() {
  const {
    favorites,
    playlists,
    playReference,
    toggleFavorite,
    addVideosToPlaylist,
    pushToast,
  } = useVedito();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[var(--vp-text)]">Favorites</h1>
        <p className="text-xs text-[var(--vp-text-secondary)]">
          Quick access to your starred local video files.
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--vp-border)] bg-[var(--vp-secondary)] p-8 text-center">
          <Heart className="mx-auto h-10 w-10 text-[var(--vp-accent)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--vp-text)]">
            No favorite videos yet
          </h2>
          <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
            Click the heart icon in the player, file explorer, or playlists to
            pin videos here.
          </p>
          <Link
            href="/files"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--vp-accent)] px-4 py-2 text-xs font-semibold text-[#17191D]"
          >
            Browse Files
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((item) => (
            <div
              key={item.id}
              className="vp-clay-card flex flex-col justify-between rounded-2xl border bg-[var(--vp-secondary)] p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-2 text-sm font-semibold text-[var(--vp-text)]">
                    {item.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item)}
                    aria-label="Remove favorite"
                    className="rounded p-1 text-[var(--vp-accent)] hover:bg-[var(--vp-surface)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
                  {item.extension.replace(".", "").toUpperCase()} •{" "}
                  {formatFileSize(item.size)} • {formatDuration(item.duration)}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--vp-border)] pt-3">
                <button
                  type="button"
                  onClick={() => playReference(item)}
                  className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-3 py-1.5 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId((cur) => (cur === item.id ? null : item.id))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2.5 py-1.5 text-xs text-[var(--vp-text)]"
                  >
                    <ListMusic className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                    Playlist
                  </button>
                  {openMenuId === item.id && (
                    <div className="absolute right-0 bottom-9 z-20 w-48 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-1.5 shadow-xl">
                      {playlists.length === 0 ? (
                        <Link
                          href="/playlists"
                          className="block rounded px-2 py-1 text-xs text-[var(--vp-accent)]"
                        >
                          Create a playlist →
                        </Link>
                      ) : (
                        playlists.map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            onClick={async () => {
                              await addVideosToPlaylist(pl.id, [
                                {
                                  id: item.videoId,
                                  name: item.name,
                                  extension: item.extension,
                                  size: item.size,
                                  lastModified: item.addedAt,
                                  mimeType: "",
                                  duration: item.duration,
                                  folderId: item.folderId,
                                  relativePath: item.relativePath,
                                  thumbnailDataUrl: item.thumbnailDataUrl,
                                  sourceType: "fs-handle",
                                  compatibility: "likely-supported",
                                },
                              ]);
                              setOpenMenuId(null);
                              pushToast(`Added to ${pl.name}`, "success");
                            }}
                            className="block w-full truncate rounded px-2 py-1.5 text-left text-xs text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
                          >
                            {pl.name}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
