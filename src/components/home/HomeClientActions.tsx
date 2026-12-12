"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, Play } from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import { getLastOpenedRoute } from "@/lib/storage";

export function HomeHeroButtons() {
  const { pwa, hasWelcomed, recent, settings } = useVedito();
  const [returnRoute, setReturnRoute] = useState("/player");

  useEffect(() => {
    if (settings.general.rememberLastPage) {
      const saved = getLastOpenedRoute();
      if (saved) setReturnRoute(saved);
    }
  }, [settings.general.rememberLastPage]);

  const isReturning = hasWelcomed || recent.length > 0;

  return (
    <div className="mt-7 space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href={returnRoute}
          className="vp-clay-btn-primary inline-flex items-center gap-2 rounded-2xl bg-[var(--vp-accent)] px-6 py-3.5 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
        >
          <Play className="h-4 w-4 fill-current" />
          Open VeditoPlay
        </Link>

        {!pwa.isInstalled && (
          <button
            type="button"
            onClick={() => pwa.triggerInstall()}
            className="vp-clay-btn-secondary inline-flex items-center gap-2 rounded-2xl border bg-[var(--vp-secondary)] px-6 py-3.5 text-sm font-semibold text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
          >
            <Download className="h-4 w-4 text-[var(--vp-accent)]" />
            Install App
          </button>
        )}
      </div>

      {isReturning && (
        <div className="flex justify-center">
          <Link
            href={returnRoute}
            className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-full border bg-[var(--vp-secondary)] px-4 py-1.5 text-xs text-[var(--vp-text-secondary)] hover:border-[var(--vp-accent)]/50 hover:text-[var(--vp-text)]"
          >
            <span>
              Welcome back
              {recent[0] ? ` • Last played: ${recent[0].name}` : ""}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
          </Link>
        </div>
      )}
    </div>
  );
}
