import React from "react";
import Link from "next/link";
import { PublicFooter } from "@/components/home/PublicFooter";
import { PublicHeader } from "@/components/home/PublicHeader";
import { VEDITOPLAY_FAQS } from "@/lib/faq-data";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "FAQ - VeditoPlay Local Video Player",
  description:
    "Frequently asked questions about VeditoPlay: local file privacy, supported video formats, SRT/VTT subtitles, offline PWA installation, and device compatibility.",
  path: "/faq",
});

export default function FaqPage() {
  const faqSchema = {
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
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[var(--vp-text)]">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm text-[var(--vp-text-secondary)]">
            Clear answers about playing local videos, permissions, subtitles,
            and installing VeditoPlay as an app.
          </p>
        </div>

        <div className="space-y-3">
          {VEDITOPLAY_FAQS.map((item) => (
            <section
              key={item.question}
              className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-5"
            >
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                {item.question}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--vp-text-secondary)]">
                {item.answer}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/player"
            className="vp-clay-btn-primary rounded-xl bg-[var(--vp-accent)] px-4 py-2.5 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
          >
            Open VeditoPlay
          </Link>
          <Link
            href="/files"
            className="vp-clay-btn-secondary rounded-xl border bg-[var(--vp-secondary)] px-4 py-2.5 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
          >
            Browse Files (This PC)
          </Link>
        </div>
      </main>

      <PublicFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </div>
  );
}
