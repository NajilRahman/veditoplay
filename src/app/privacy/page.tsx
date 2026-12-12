import React from "react";
import Link from "next/link";
import { PublicFooter } from "@/components/home/PublicFooter";
import { PublicHeader } from "@/components/home/PublicHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "VeditoPlay Privacy Policy: how local file access, IndexedDB metadata, and browser permissions work with zero video uploads.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <article className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--vp-text)]">
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
              Effective Date: December 2026
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              1. Local Media Playback
            </h2>
            <p>
              VeditoPlay plays your selected media directly in your browser. Your
              local video files are not uploaded to a VeditoPlay server. File
              access is controlled by your browser permissions.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              2. Data Stored Locally on Your Device
            </h2>
            <p>
              VeditoPlay operates without user accounts, server databases, or
              remote media storage. To provide convenience features, VeditoPlay
              stores the following data locally inside your browser&apos;s
              IndexedDB and LocalStorage:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>
                Authorized directory and file handles (when supported by your
                browser&apos;s File System Access API) so you can reconnect
                folders without copying files.
              </li>
              <li>
                Playlist definitions, favorites, and recently played playback
                timestamps.
              </li>
              <li>
                Application preferences such as theme, default aspect ratio,
                volume, and subtitle styling.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              3. Permissions and Data Removal
            </h2>
            <p>
              You can revoke folder access, clear playback history, delete
              playlists, or reset all local preferences at any time on the{" "}
              <Link
                href="/settings"
                className="text-[var(--vp-accent)] hover:underline"
              >
                Settings
              </Link>{" "}
              page, or by clearing site data in your browser settings.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              4. Offline Caching (Service Worker)
            </h2>
            <p>
              VeditoPlay&apos;s Service Worker caches only static application
              shell assets (pages, icons, fonts, and stylesheets) so the app can
              open offline. It is explicitly configured not to cache your
              personal video files.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              5. Aggregated Traffic Analytics
            </h2>
            <p>
              VeditoPlay uses Vercel Web Analytics and Google Tag / Google
              Analytics (<code>GTM-KSZ3JL77</code>) to measure basic website
              visits and page performance. Your local video files, filenames,
              folders, and playlists remain on your device and are never
              uploaded or shared with analytics providers.
            </p>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
