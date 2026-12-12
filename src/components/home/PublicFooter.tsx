import React from "react";
import Link from "next/link";
import { VeditoLogo } from "@/components/ui/VeditoLogo";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--vp-border)] bg-[var(--vp-secondary)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <VeditoLogo size="sm" />
            <p className="text-xs leading-relaxed text-[var(--vp-text-secondary)]">
              Your Personal Video Player. Free, lightweight, and privacy-first
              local video playback directly in your browser.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--vp-text)]">
              Application
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[var(--vp-text-secondary)]">
              <li>
                <Link href="/player" className="hover:text-[var(--vp-accent)]">
                  Video Player
                </Link>
              </li>
              <li>
                <Link href="/files" className="hover:text-[var(--vp-accent)]">
                  Files (This PC)
                </Link>
              </li>
              <li>
                <Link
                  href="/playlists"
                  className="hover:text-[var(--vp-accent)]"
                >
                  Playlists
                </Link>
              </li>
              <li>
                <Link href="/recent" className="hover:text-[var(--vp-accent)]">
                  Recently Played
                </Link>
              </li>
              <li>
                <Link
                  href="/favorites"
                  className="hover:text-[var(--vp-accent)]"
                >
                  Favorites
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--vp-text)]">
              Resources
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[var(--vp-text-secondary)]">
              <li>
                <Link
                  href="/settings"
                  className="hover:text-[var(--vp-accent)]"
                >
                  Settings &amp; Shortcuts
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--vp-accent)]">
                  About VeditoPlay
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[var(--vp-accent)]">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--vp-text)]">
              Legal &amp; Privacy
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[var(--vp-text-secondary)]">
              <li>
                <Link href="/privacy" className="hover:text-[var(--vp-accent)]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--vp-accent)]">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--vp-border)] pt-6 text-xs text-[var(--vp-text-secondary)]">
          <p>
            © {new Date().getFullYear()} VeditoPlay. Runs locally on your
            device with zero media uploads.
          </p>
          <p>Free browser video player &amp; installable PWA.</p>
        </div>
      </div>
    </footer>
  );
}
