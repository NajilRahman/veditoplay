"use client";

import React from "react";
import { AlertCircle, FolderSync, FileSearch, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useVedito } from "@/context/VeditoProvider";

export function MissingFileModal() {
  const router = useRouter();
  const {
    missingPrompt,
    setMissingPrompt,
    fileAccess,
    playVideoItem,
    pushToast,
  } = useVedito();

  if (!missingPrompt) return null;

  const handleReconnectFolder = async () => {
    if (!missingPrompt.folderId) return;
    const ok = await fileAccess.reconnectFolder(missingPrompt.folderId);
    if (!ok) return;

    const resolved = await fileAccess.resolveVideoFile({
      videoId: missingPrompt.videoId,
      name: missingPrompt.name,
      folderId: missingPrompt.folderId,
    });
    if (resolved.ok) {
      const startPosition = missingPrompt.startPosition;
      setMissingPrompt(null);
      await playVideoItem(
        {
          id: missingPrompt.videoId,
          name: missingPrompt.name,
          extension:
            missingPrompt.name.slice(missingPrompt.name.lastIndexOf(".")) || "",
          size: resolved.file.size,
          lastModified: resolved.file.lastModified,
          mimeType: resolved.file.type,
          sourceType: "fs-handle",
          folderId: missingPrompt.folderId,
          handle: resolved.handle,
          file: resolved.file,
          compatibility: "likely-supported",
        },
        { startPosition, navigateToPlayer: true }
      );
    } else {
      pushToast(
        "Folder reconnected, but this file could not be found in its previous path.",
        "warning"
      );
    }
  };

  const handleLocateManually = async () => {
    const items = await fileAccess.openVideos(false);
    if (items.length > 0) {
      const startPosition = missingPrompt.startPosition;
      setMissingPrompt(null);
      await playVideoItem(items[0], {
        startPosition,
        navigateToPlayer: true,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="missing-file-title"
    >
      <div className="vp-clay-modal w-full max-w-md rounded-3xl border bg-[var(--vp-secondary)] p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="missing-file-title"
                className="text-base font-semibold text-[var(--vp-text)]"
              >
                {missingPrompt.reason === "needs-permission"
                  ? "Renew File Permission"
                  : "Locate Video File"}
              </h2>
              <p className="text-xs text-[var(--vp-text-secondary)] truncate max-w-[260px]">
                {missingPrompt.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMissingPrompt(null)}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
          {missingPrompt.reason === "needs-permission"
            ? "Your browser paused access to this file after reopening the app. Reconnect folder access or select the file again to resume playback."
            : "VeditoPlay stores file references only and never uploads or copies your videos. Because this file was opened in an earlier session or moved, please locate it on your device."}
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          {missingPrompt.folderId && (
            <button
              type="button"
              onClick={handleReconnectFolder}
              className="vp-clay-btn-primary flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--vp-accent)] px-4 py-2.5 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              <FolderSync className="h-4 w-4" />
              Reconnect Folder Access
            </button>
          )}
          <button
            type="button"
            onClick={handleLocateManually}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              missingPrompt.folderId
                ? "vp-clay-btn-secondary border bg-[var(--vp-surface)] text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                : "vp-clay-btn-primary bg-[var(--vp-accent)] text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            }`}
          >
            <FileSearch className="h-4 w-4" />
            Locate File on Device
          </button>
          <button
            type="button"
            onClick={() => {
              setMissingPrompt(null);
              router.push("/files");
            }}
            className="w-full rounded-lg px-4 py-2 text-xs font-medium text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
          >
            Open Files Explorer
          </button>
        </div>
      </div>
    </div>
  );
}
