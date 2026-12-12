import React from "react";
import { PublicFooter } from "@/components/home/PublicFooter";
import { PublicHeader } from "@/components/home/PublicHeader";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Terms of Use for VeditoPlay, a free client-side browser video player and installable Progressive Web App.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <article className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--vp-text)]">
              Terms of Use
            </h1>
            <p className="mt-1 text-xs text-[var(--vp-text-secondary)]">
              Effective Date: December 2026
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              1. Client-Side Software
            </h2>
            <p>
              VeditoPlay is provided free of charge as a browser-based media
              player. All video playback and file handling run locally on your
              device using standard web APIs supported by your browser.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              2. Browser Compatibility &amp; Codecs
            </h2>
            <p>
              Playback of specific video containers and audio/video codecs
              depends on your operating system and browser capabilities.
              VeditoPlay does not guarantee playback of every file format across
              every browser.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              3. User Responsibility
            </h2>
            <p>
              You retain full ownership and responsibility for the local media
              and subtitle files you choose to open in VeditoPlay. VeditoPlay
              does not host, distribute, or index media content.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
            <h2 className="text-base font-semibold text-[var(--vp-text)]">
              4. Disclaimer of Warranty
            </h2>
            <p>
              VeditoPlay is provided &ldquo;as is&rdquo; without warranties of
              any kind, express or implied, to the maximum extent permitted by
              applicable law.
            </p>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
