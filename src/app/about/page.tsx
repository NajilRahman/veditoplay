import React from "react";
import Link from "next/link";
import { PublicFooter } from "@/components/home/PublicFooter";
import { PublicHeader } from "@/components/home/PublicHeader";
import { VeditoLogo } from "@/components/ui/VeditoLogo";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About VeditoPlay - Free Local Browser Video Player",
  description:
    "Learn about VeditoPlay, a free client-side video player for Windows, Mac, Android, and iOS with zero uploads, browser permissions, and open-source technology.",
  path: "/about",
  keywords: [
    "about veditoplay",
    "free open source web video player",
    "private local browser video player",
  ],
});

export default function AboutPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "About",
        item: `${SITE_URL}/about`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        <section className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <VeditoLogo size="lg" />
            <span className="rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-1 font-mono text-xs text-[var(--vp-accent)]">
              Version 1.0.0
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[var(--vp-text)]">
            About VeditoPlay
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            VeditoPlay is a free, open-source-oriented desktop and mobile web
            video player designed to play local video files directly from your
            device with a clean, distraction-free dark interface.
          </p>

          <div className="mt-6 rounded-xl border border-[var(--vp-accent)]/40 bg-[var(--vp-accent-muted)] p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--vp-accent)]">
              Privacy Statement
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--vp-text)]">
              VeditoPlay plays your selected media directly in your browser. Your
              local video files are not uploaded to a VeditoPlay server. File
              access is controlled by your browser permissions.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              Technology Architecture
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
              <li>
                <strong className="text-[var(--vp-text)]">Framework:</strong>{" "}
                Next.js (App Router), React, TypeScript, Tailwind CSS
              </li>
              <li>
                <strong className="text-[var(--vp-text)]">Playback:</strong>{" "}
                HTML5 Video API, Web Audio DelayNode, CSS transform &amp; filter
                engine, WebVTT &amp; SRT subtitle converter
              </li>
              <li>
                <strong className="text-[var(--vp-text)]">File Access:</strong>{" "}
                Browser File System Access API with native file input fallback
              </li>
              <li>
                <strong className="text-[var(--vp-text)]">Local Data:</strong>{" "}
                IndexedDB for folder handles, playlists, and resume positions;
                LocalStorage for UI preferences
              </li>
              <li>
                <strong className="text-[var(--vp-text)]">Offline PWA:</strong>{" "}
                Web App Manifest and Service Worker shell caching
              </li>
            </ul>
          </div>

          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              Source Code &amp; Configuration
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
              VeditoPlay is structured for transparent self-hosting and Vercel
              static/app deployment with zero backend dependencies.
            </p>
            <div className="mt-3 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-3 font-mono text-xs text-[var(--vp-text)]">
              <div className="text-[11px] text-[var(--vp-text-secondary)]">
                GitHub Repository:
              </div>
              <a
                href="https://github.com/NajilRahman/veditoplay"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block break-all text-[var(--vp-accent)] hover:underline"
              >
                https://github.com/NajilRahman/veditoplay
              </a>
            </div>
            <div className="mt-4 flex gap-3 text-xs">
              <Link
                href="/player"
                className="font-semibold text-[var(--vp-accent)] hover:underline"
              >
                Open Player →
              </Link>
              <Link
                href="/privacy"
                className="text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </section>

        <section className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
          <h2 className="text-base font-semibold text-[var(--vp-text)]">
            Third-Party License Acknowledgments
          </h2>
          <p className="mt-1.5 text-xs text-[var(--vp-text-secondary)]">
            VeditoPlay is built with open-source libraries under permissive
            licenses:
          </p>
          <ul className="mt-3 divide-y divide-[var(--vp-border)] text-xs">
            <li className="flex items-center justify-between py-2">
              <span className="font-medium text-[var(--vp-text)]">Next.js</span>
              <span className="text-[var(--vp-text-secondary)]">MIT License</span>
            </li>
            <li className="flex items-center justify-between py-2">
              <span className="font-medium text-[var(--vp-text)]">
                React &amp; React DOM
              </span>
              <span className="text-[var(--vp-text-secondary)]">MIT License</span>
            </li>
            <li className="flex items-center justify-between py-2">
              <span className="font-medium text-[var(--vp-text)]">
                Tailwind CSS
              </span>
              <span className="text-[var(--vp-text-secondary)]">MIT License</span>
            </li>
            <li className="flex items-center justify-between py-2">
              <span className="font-medium text-[var(--vp-text)]">
                Lucide React Icons
              </span>
              <span className="text-[var(--vp-text-secondary)]">ISC License</span>
            </li>
          </ul>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
