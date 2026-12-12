"use client";

import React from "react";
import { Download, Laptop, Share, Smartphone, X } from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";

export function PwaInstallModal() {
  const { pwa } = useVedito();

  if (!pwa.installModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div className="vp-clay-modal w-full max-w-lg rounded-3xl border bg-[var(--vp-secondary)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="pwa-install-title"
                className="text-lg font-semibold text-[var(--vp-text)]"
              >
                Install VeditoPlay
              </h2>
              <p className="text-xs text-[var(--vp-text-secondary)]">
                Run VeditoPlay as a standalone desktop or mobile app.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => pwa.setInstallModalOpen(false)}
            aria-label="Close installation guide"
            className="rounded-lg p-1.5 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {pwa.canPromptInstall && (
          <div className="mt-4 rounded-lg border border-[var(--vp-accent)]/40 bg-[var(--vp-accent-muted)] p-4">
            <p className="text-sm text-[var(--vp-text)]">
              Your browser supports direct one-click installation.
            </p>
            <button
              type="button"
              onClick={() => pwa.triggerInstall()}
              className="vp-clay-btn-primary mt-3 inline-flex items-center gap-2 rounded-xl bg-[var(--vp-accent)] px-4 py-2 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              <Download className="h-4 w-4" />
              Install App Now
            </button>
          </div>
        )}

        <div className="mt-5 space-y-4 text-sm text-[var(--vp-text-secondary)]">
          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-surface)] p-3.5">
            <div className="flex items-center gap-2 font-medium text-[var(--vp-text)]">
              <Laptop className="h-4 w-4 text-[var(--vp-accent)]" />
              Desktop (Windows / macOS / ChromeOS)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              In Chrome or Microsoft Edge, click the{" "}
              <strong className="text-[var(--vp-text)]">Install</strong> icon in
              the address bar (or open the browser menu and select{" "}
              <strong className="text-[var(--vp-text)]">
                Save and share → Install VeditoPlay
              </strong>
              ). On macOS Safari, choose{" "}
              <strong className="text-[var(--vp-text)]">
                File → Add to Dock
              </strong>
              .
            </p>
          </div>

          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-surface)] p-3.5">
            <div className="flex items-center gap-2 font-medium text-[var(--vp-text)]">
              <Smartphone className="h-4 w-4 text-[var(--vp-accent)]" />
              Android (Chrome / Edge / Brave)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              Tap the browser menu (<strong className="text-[var(--vp-text)]">⋮</strong>)
              and select{" "}
              <strong className="text-[var(--vp-text)]">
                Add to Home screen → Install app
              </strong>
              .
            </p>
          </div>

          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-surface)] p-3.5">
            <div className="flex items-center gap-2 font-medium text-[var(--vp-text)]">
              <Share className="h-4 w-4 text-[var(--vp-accent)]" />
              iPhone &amp; iPad (Safari)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              Tap the <strong className="text-[var(--vp-text)]">Share</strong>{" "}
              button at the bottom of Safari, scroll down, and tap{" "}
              <strong className="text-[var(--vp-text)]">
                Add to Home Screen
              </strong>
              .
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-[var(--vp-text-secondary)]">
          Offline support caches the VeditoPlay app interface so it opens
          without internet. Local video files remain on your device and are
          accessed via browser permissions.
        </p>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => pwa.setInstallModalOpen(false)}
            className="vp-clay-btn-secondary rounded-xl border bg-[var(--vp-surface)] px-4 py-2 text-sm font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
