"use client";

import React from "react";
import Link from "next/link";
import { Clock, Play, RotateCcw, Trash2 } from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import {
  formatDuration,
  formatFileSize,
  formatRelativeDate,
} from "@/lib/video-utils";

export function RecentWorkspace() {
  const {
    recent,
    settings,
    playReference,
    removeRecentEntry,
    clearHistoryData,
  } = useVedito();

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--vp-text)]">
            Recently Played
          </h1>
          <p className="text-xs text-[var(--vp-text-secondary)]">
            Resume videos right where you left off. History is stored locally on
            this device.
          </p>
        </div>

        {recent.length > 0 && (
          <button
            type="button"
            onClick={clearHistoryData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-secondary)] px-3.5 py-2 text-xs font-medium text-[var(--vp-text)] hover:border-red-500/50 hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear History
          </button>
        )}
      </div>

      {!settings.general.savePlaybackHistory && (
        <div className="rounded-xl border border-[var(--vp-accent)]/40 bg-[var(--vp-accent-muted)] p-3.5 text-xs text-[var(--vp-text)]">
          Playback history tracking is currently paused in{" "}
          <Link
            href="/settings"
            className="font-semibold text-[var(--vp-accent)] underline"
          >
            Settings → General
          </Link>
          .
        </div>
      )}

      {recent.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--vp-border)] bg-[var(--vp-secondary)] p-8 text-center">
          <Clock className="mx-auto h-10 w-10 text-[var(--vp-accent)]" />
          <h2 className="mt-3 text-base font-semibold text-[var(--vp-text)]">
            No playback history yet
          </h2>
          <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
            Videos you watch in VeditoPlay will appear here with resume
            timestamps.
          </p>
          <Link
            href="/player"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--vp-accent)] px-4 py-2 text-xs font-semibold text-[#17191D]"
          >
            Open Player
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {recent.map((item) => {
            const pct =
              item.duration > 0
                ? Math.min(100, (item.lastPosition / item.duration) * 100)
                : 0;
            return (
              <div
                key={item.id}
                className="vp-clay-card flex flex-col justify-between gap-3 rounded-2xl border bg-[var(--vp-secondary)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--vp-text)]">
                      {item.name}
                    </span>
                    <span className="rounded bg-[var(--vp-surface)] px-1.5 py-0.5 text-[10px] uppercase text-[var(--vp-text-secondary)]">
                      {item.extension.replace(".", "") || "video"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--vp-text-secondary)]">
                    <span>Played {formatRelativeDate(item.lastPlayedAt)}</span>
                    <span>•</span>
                    <span className="font-mono">
                      {formatDuration(item.lastPosition)} /{" "}
                      {formatDuration(item.duration)}
                    </span>
                    <span>•</span>
                    <span>{formatFileSize(item.size)}</span>
                  </div>
                  <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-[var(--vp-surface)]">
                    <div
                      className="h-full bg-[var(--vp-accent)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      playReference(item, { startPosition: item.lastPosition })
                    }
                    className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-3.5 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => playReference(item, { startPosition: 0 })}
                    title="Play from start"
                    aria-label="Play from start"
                    className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] p-2 text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRecentEntry(item.id)}
                    aria-label={`Remove ${item.name} from history`}
                    className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] p-2 text-[var(--vp-text-secondary)] hover:text-red-400"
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
  );
}
