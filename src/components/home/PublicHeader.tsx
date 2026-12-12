"use client";

import React from "react";
import Link from "next/link";
import { Download, Play } from "lucide-react";
import { VeditoLogo } from "@/components/ui/VeditoLogo";
import { PwaInstallModal } from "@/components/pwa/PwaInstallModal";
import { useVedito } from "@/context/VeditoProvider";

export function PublicHeader() {
  const { pwa } = useVedito();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--vp-border)] bg-[var(--vp-secondary)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="VeditoPlay Homepage">
            <VeditoLogo size="md" />
          </Link>

          <nav
            aria-label="Homepage Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--vp-text-secondary)]"
          >
            <Link
              href="/#features"
              className="hover:text-[var(--vp-text)] transition-colors"
            >
              Features
            </Link>
            <Link
              href="/#how-it-works"
              className="hover:text-[var(--vp-text)] transition-colors"
            >
              How it works
            </Link>
            <Link
              href="/#faq"
              className="hover:text-[var(--vp-text)] transition-colors"
            >
              FAQ
            </Link>
            <Link
              href="/about"
              className="hover:text-[var(--vp-text)] transition-colors"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={() => pwa.triggerInstall()}
                className="vp-clay-btn-secondary hidden sm:inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                Install App
              </button>
            )}
            <Link
              href="/player"
              className="vp-clay-btn-primary inline-flex items-center gap-1.5 rounded-xl bg-[var(--vp-accent)] px-4 py-2 text-xs sm:text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Open Player
            </Link>
          </div>
        </div>
      </header>
      <PwaInstallModal />
    </>
  );
}
