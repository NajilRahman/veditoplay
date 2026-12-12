import React from "react";
import Link from "next/link";
import { WifiOff } from "lucide-react";
import { VeditoLogo } from "@/components/ui/VeditoLogo";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Offline Mode",
  description:
    "VeditoPlay offline app shell fallback page. Open the player or files explorer to watch local device videos offline.",
  path: "/offline",
});

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--vp-bg)] px-4 text-center text-[var(--vp-text)]">
      <div className="vp-clay-modal w-full max-w-md rounded-3xl border bg-[var(--vp-secondary)] p-7">
        <div className="flex justify-center">
          <VeditoLogo size="md" />
        </div>
        <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold">You are offline</h1>
        <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
          VeditoPlay&apos;s cached player interface is ready. You can still open
          and play compatible local video files stored on your device.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/player"
            className="vp-clay-btn-primary rounded-xl bg-[var(--vp-accent)] px-4 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
          >
            Go to Player
          </Link>
          <Link
            href="/files"
            className="vp-clay-btn-secondary rounded-xl border bg-[var(--vp-surface)] px-4 py-2 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
          >
            Browse Local Files
          </Link>
        </div>
      </div>
    </div>
  );
}
