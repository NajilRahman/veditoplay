"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FolderOpen,
  Info,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { VeditoLogo } from "@/components/ui/VeditoLogo";
import { useVedito } from "@/context/VeditoProvider";

interface WelcomeAccessCardProps {
  onDismiss?: () => void;
  compact?: boolean;
}

export function WelcomeAccessCard({
  onDismiss,
  compact = false,
}: WelcomeAccessCardProps) {
  const router = useRouter();
  const {
    openVideosAndPlay,
    chooseFolderWithFeedback,
    markWelcomed,
    fileAccess,
  } = useVedito();
  const [stepExplainOpen, setStepExplainOpen] = useState(false);

  const handleOpenVideo = async () => {
    await openVideosAndPlay(true);
    onDismiss?.();
  };

  const handleChooseFolder = async () => {
    await chooseFolderWithFeedback("videos");
    markWelcomed();
    onDismiss?.();
    router.push("/files");
  };

  const handleAllowAccess = async () => {
    if (fileAccess.fsApiSupported.directory) {
      await handleChooseFolder();
    } else {
      await handleOpenVideo();
    }
  };

  const handleMaybeLater = () => {
    markWelcomed();
    onDismiss?.();
  };

  return (
    <div
      className={`vp-clay-modal mx-auto w-full ${
        compact ? "max-w-lg p-5" : "max-w-xl p-6 sm:p-8"
      } rounded-3xl border bg-[var(--vp-secondary)]`}
    >
      <div className="flex flex-col items-center text-center">
        <VeditoLogo size={compact ? "md" : "lg"} />
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[var(--vp-text)] sm:text-3xl">
          Welcome to VeditoPlay
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[var(--vp-text-secondary)]">
          Your videos, your device, your player.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleOpenVideo}
          className="vp-clay-btn-primary flex items-center justify-center gap-2.5 rounded-2xl bg-[var(--vp-accent)] px-4 py-3.5 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
        >
          <Play className="h-4 w-4 fill-current" />
          Open Video
        </button>
        <button
          type="button"
          onClick={() => setStepExplainOpen(true)}
          className="vp-clay-btn-secondary flex items-center justify-center gap-2.5 rounded-2xl border bg-[var(--vp-surface)] px-4 py-3.5 text-sm font-semibold text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
        >
          <FolderOpen className="h-4 w-4 text-[var(--vp-accent)]" />
          Choose Video Folder
        </button>
      </div>

      <div className="vp-clay-inset mt-5 rounded-2xl border bg-[var(--vp-bg)] p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vp-accent)]" />
          <div className="text-left">
            <p className="text-xs leading-relaxed text-[var(--vp-text)]">
              Allow VeditoPlay to access the files you select so you can browse
              and play videos directly on your device. Your videos are never
              uploaded.
            </p>
            {fileAccess.fsApiSupported.checked &&
              !fileAccess.fsApiSupported.directory && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--vp-text-secondary)]">
                <Info className="h-3.5 w-3.5 shrink-0 text-[var(--vp-accent)]" />
                This browser uses the standard file/folder picker instead of
                persistent File System Access handles.
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleMaybeLater}
            className="vp-clay-btn-secondary rounded-xl border bg-[var(--vp-surface)] px-4 py-2 text-xs font-medium text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface-hover)] hover:text-[var(--vp-text)]"
          >
            Maybe Later
          </button>
          <button
            type="button"
            onClick={handleAllowAccess}
            className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-4 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Allow Access
          </button>
        </div>
      </div>

      {stepExplainOpen && (
        <div className="mt-3 rounded-xl border border-[var(--vp-accent)]/40 bg-[var(--vp-accent-muted)] p-3.5 text-left">
          <p className="text-xs font-medium text-[var(--vp-text)]">
            Browser Permission Notice
          </p>
          <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
            Clicking Continue opens your browser&apos;s native folder picker so
            you choose exactly which folder VeditoPlay can read. VeditoPlay
            never scans your computer automatically.
          </p>
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStepExplainOpen(false)}
              className="rounded-md px-2.5 py-1 text-xs text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleChooseFolder}
              className="rounded-md bg-[var(--vp-accent)] px-3 py-1 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              Continue to Picker
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
