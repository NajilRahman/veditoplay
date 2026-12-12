import React from "react";
import Link from "next/link";
import {
  Download,
  FolderOpen,
  HardDrive,
  SlidersHorizontal,
} from "lucide-react";
import { HomeHeroButtons } from "@/components/home/HomeClientActions";
import { PublicFooter } from "@/components/home/PublicFooter";
import { PublicHeader } from "@/components/home/PublicHeader";
import { VEDITOPLAY_FAQS } from "@/lib/faq-data";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "VeditoPlay - Free Online Video Player | Play Videos From Your Device",
  description:
    "Play videos directly from your device with VeditoPlay, a free customizable video player. Enjoy fullscreen, subtitles, playlists, playback controls and offline PWA installation.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "free online video player",
    "free video player for PC",
    "free browser video player",
    "play local videos online",
    "free video player for Windows",
    "installable web video player",
    "free video player with subtitles",
    "customizable video player",
    "online video player without uploading",
  ],
});

export default function HomePage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "VeditoPlay",
      url: SITE_URL,
      description:
        "A free, modern, customizable online video player that plays local videos directly from your device without uploading.",
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "VeditoPlay",
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      sameAs: ["https://github.com/NajilRahman/veditoplay"],
    },
    {
      "@context": "https://schema.org",
      "@type": ["SoftwareApplication", "WebApplication"],
      name: "VeditoPlay",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Windows, macOS, Android, iOS, ChromeOS, Linux",
      browserRequirements: "Requires HTML5 Video support in a modern browser",
      isAccessibleForFree: true,
      url: `${SITE_URL}/player`,
      screenshot: `${SITE_URL}/og-image.png`,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "100% free local video playback directly in your browser with zero uploads",
        "Custom This PC-style local folder explorer with browser permission controls",
        "SRT and WebVTT subtitle loading, conversion, styling, and delay sync",
        "Display modes (Auto, Fit, Fill, Stretch, Zoom, Center), aspect ratios, rotation, and color filters",
        "Persistent local playlists, favorites, shuffle, repeat, and resume playback",
        "Installable offline-capable Progressive Web App (PWA) for Windows, macOS, Android, and iOS",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to play local videos for free with VeditoPlay",
      description:
        "Open and customize local video files directly in your browser without uploading them to a server.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Open VeditoPlay",
          text: "Launch the free player in your browser or open the installed desktop or mobile app without signing in.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Select your video",
          text: "Pick any video file or connect a video folder using browser-managed read permissions.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Enjoy watching",
          text: "Control playback speed, subtitles, playlists, fullscreen, and aspect ratio smoothly on your device.",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: VEDITOPLAY_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <p className="vp-clay-inset inline-flex items-center gap-2 rounded-full border bg-[var(--vp-secondary)] px-3.5 py-1 text-xs font-medium text-[var(--vp-text-secondary)]">
            Free Browser Video Player • Zero Uploads • No Account Required
          </p>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--vp-text)] sm:text-5xl">
            Your Videos. Your Player.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--vp-text-secondary)] sm:text-lg">
            A free, simple video player that works directly from your device.
          </p>

          <HomeHeroButtons />
        </section>

        {/* Three Simple Feature Blocks */}
        <section
          id="features"
          className="border-t border-[var(--vp-border)] bg-[var(--vp-secondary)]/50 py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-[var(--vp-text)]">
              A Free Video Player Built for Local Playback on PC and Mobile
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              <article className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
                <div className="vp-clay-btn-secondary flex h-11 w-11 items-center justify-center rounded-2xl border bg-[var(--vp-surface)] text-[var(--vp-accent)]">
                  <HardDrive className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--vp-text)]">
                  Play Local Videos Free
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                  Browse permitted folders inside our Windows-style This PC
                  explorer or open MP4, WebM, MOV, and MKV files directly from
                  your device with zero uploads.
                </p>
              </article>

              <article className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
                <div className="vp-clay-btn-secondary flex h-11 w-11 items-center justify-center rounded-2xl border bg-[var(--vp-surface)] text-[var(--vp-accent)]">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--vp-text)]">
                  Customize Your Player
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                  Switch Fit, Fill, Stretch, Zoom, or Center modes, adjust
                  aspect ratios and playback speed, rotate or mirror video, tune
                  color filters, and load .srt or .vtt subtitles.
                </p>
              </article>

              <article className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6">
                <div className="vp-clay-btn-secondary flex h-11 w-11 items-center justify-center rounded-2xl border bg-[var(--vp-surface)] text-[var(--vp-accent)]">
                  <Download className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--vp-text)]">
                  Install and Use Offline
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                  Install VeditoPlay free as a standalone desktop or mobile PWA
                  on Windows, macOS, Android, or iOS. Launch the cached app
                  offline with playlists and resume history.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-[var(--vp-border)] py-14"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-[var(--vp-text)]">
              How It Works
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[
                {
                  step: "1",
                  title: "Open VeditoPlay",
                  desc: "Launch the player in your browser or open the installed desktop or mobile app without signing in.",
                },
                {
                  step: "2",
                  title: "Select your video",
                  desc: "Pick any video file or connect a video folder using browser-managed read permissions.",
                },
                {
                  step: "3",
                  title: "Enjoy watching",
                  desc: "Control playback speed, subtitles, playlists, fullscreen, and aspect ratio smoothly on your device.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-5"
                >
                  <span className="vp-clay-btn-primary inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--vp-accent)] text-xs font-bold text-[#17191D]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-[var(--vp-text)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link
                href="/files"
                className="vp-clay-btn-secondary inline-flex items-center gap-2 rounded-2xl border bg-[var(--vp-secondary)] px-4 py-2.5 text-xs font-semibold text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
              >
                <FolderOpen className="h-4 w-4 text-[var(--vp-accent)]" />
                Explore Files (This PC)
              </Link>
            </div>
          </div>
        </section>

        {/* Visible FAQ Section */}
        <section
          id="faq"
          className="border-t border-[var(--vp-border)] bg-[var(--vp-secondary)]/40 py-14"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold text-[var(--vp-text)]">
                Frequently Asked Questions
              </h2>
              <Link
                href="/faq"
                className="text-xs font-medium text-[var(--vp-accent)] hover:underline"
              >
                Dedicated FAQ Page →
              </Link>
            </div>

            <div className="mt-6 space-y-3">
              {VEDITOPLAY_FAQS.map((item) => (
                <details
                  key={item.question}
                  className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-4"
                >
                  <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--vp-text)]">
                    {item.question}
                  </summary>
                  <p className="mt-2.5 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </div>
  );
}
