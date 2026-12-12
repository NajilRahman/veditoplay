"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Download,
  FolderOpen,
  Heart,
  HelpCircle,
  Info,
  ListMusic,
  Monitor,
  Moon,
  Play,
  Plus,
  Settings,
  Sun,
  WifiOff,
  X,
} from "lucide-react";
import { MissingFileModal } from "@/components/pwa/MissingFileModal";
import { PwaInstallModal } from "@/components/pwa/PwaInstallModal";
import { VeditoLogo } from "@/components/ui/VeditoLogo";
import { useVedito } from "@/context/VeditoProvider";

interface AppShellProps {
  children: React.ReactNode;
  hideSidebar?: boolean;
  hideChrome?: boolean;
  sectionLabel?: string;
}

export function AppShell({
  children,
  hideSidebar = false,
  hideChrome = false,
  sectionLabel,
}: AppShellProps) {
  const pathname = usePathname();
  const {
    t,
    pwa,
    settings,
    cycleTheme,
    openVideosAndPlay,
    player,
    fileAccess,
    toasts,
    dismissToast,
  } = useVedito();

  const topTabs = [
    { href: "/player", label: t.nav.player, icon: Play },
    { href: "/files", label: t.nav.files, icon: FolderOpen },
    { href: "/playlists", label: t.nav.playlists, icon: ListMusic },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

  const sideLinks = [
    { href: "/files", label: t.actions.thisPc, icon: Monitor },
    { href: "/recent", label: t.nav.recent, icon: Clock },
    { href: "/playlists", label: t.nav.playlists, icon: ListMusic },
    { href: "/favorites", label: t.nav.favorites, icon: Heart },
  ];

  const ThemeIcon =
    settings.general.theme === "light"
      ? Sun
      : settings.general.theme === "midnight"
        ? Monitor
        : Moon;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vp-bg)] text-[var(--vp-text)]">
      {/* Desktop & Mobile Top Navigation */}
      {!hideChrome && (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--vp-border)] bg-[var(--vp-secondary)] px-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-lg focus-visible:outline-2"
              aria-label="VeditoPlay Home"
            >
              <VeditoLogo size="sm" />
            </Link>
            {sectionLabel && (
              <span className="hidden items-center gap-1.5 text-xs font-medium text-[var(--vp-text-secondary)] lg:inline-flex">
                <span aria-hidden="true" className="text-[var(--vp-border)]">
                  ▸
                </span>
                <span>{sectionLabel}</span>
              </span>
            )}
          </div>

          {/* Desktop primary nav tabs */}
          <nav
            aria-label="Primary Application Navigation"
            className="hidden md:flex items-center gap-1"
          >
            {topTabs.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                    active
                      ? "vp-clay-pill-active bg-[var(--vp-surface)] text-[var(--vp-accent)] border border-[var(--vp-accent)]/35"
                      : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)] border border-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right toolbar utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {!pwa.isOnline && (
              <span
                className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 text-[11px] font-medium text-[var(--vp-text-secondary)]"
                title="App shell running offline"
              >
                <WifiOff className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            {!pwa.isInstalled && (
              <button
                type="button"
                onClick={() => pwa.triggerInstall()}
                className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                title={t.actions.installApp}
              >
                <Download className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                <span className="hidden sm:inline">{t.actions.installApp}</span>
              </button>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              title={`Theme: ${settings.general.theme} (click to switch)`}
              aria-label="Switch color theme"
              className="vp-clay-btn-secondary rounded-xl border bg-[var(--vp-surface)] p-2 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface-hover)] hover:text-[var(--vp-text)]"
            >
              <ThemeIcon className="h-4 w-4" />
            </button>
          </div>
        </header>
      )}

      {/* Main Content Area with Desktop Sidebar */}
      <div className="flex flex-1 min-h-0">
        {!hideChrome && !hideSidebar && (
          <aside
            aria-label="Library Navigation"
            className="hidden md:flex w-56 shrink-0 flex-col justify-between border-r border-[var(--vp-border)] bg-[var(--vp-secondary)] p-3"
          >
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => openVideosAndPlay(true)}
                className="vp-clay-btn-primary flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--vp-accent)] px-3.5 py-2.5 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>{t.actions.openVideo}</span>
              </button>

              <nav className="space-y-1.5">
                {sideLinks.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        active
                          ? "vp-clay-btn-secondary bg-[var(--vp-surface)] text-[var(--vp-accent)]"
                          : "text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)]/70 hover:text-[var(--vp-text)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {player.currentVideo && pathname !== "/player" && (
                <Link
                  href="/player"
                  className="vp-clay-card block rounded-2xl border border-[var(--vp-accent)]/40 bg-[var(--vp-surface)] p-3 transition-colors hover:border-[var(--vp-accent)]"
                >
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--vp-accent)]">
                    <Play className="h-3 w-3 fill-current" />
                    Active Media
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-[var(--vp-text)]">
                    {player.currentVideo.name}
                  </p>
                </Link>
              )}
            </div>

            <div className="space-y-2 border-t border-[var(--vp-border)] pt-3 text-xs text-[var(--vp-text-secondary)]">
              <div className="flex items-center justify-between px-1">
                <span>Authorized folders</span>
                <span className="font-mono text-[var(--vp-text)]">
                  {fileAccess.folders.length}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
                >
                  <Info className="h-3.5 w-3.5" />
                  <span>{t.nav.about}</span>
                </Link>
                <Link
                  href="/faq"
                  className="inline-flex items-center gap-1 rounded px-1.5 py-1 hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>{t.nav.faq}</span>
                </Link>
              </div>
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 pb-20 md:pb-0">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      {!hideChrome && (
        <nav
          aria-label="Mobile Navigation"
          className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-4 border-t border-[var(--vp-border)] bg-[var(--vp-secondary)]/95 backdrop-blur md:hidden pb-[env(safe-area-inset-bottom)]"
        >
          {topTabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-[var(--vp-accent)]"
                    : "text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 flex max-w-sm flex-col gap-2 md:bottom-5"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="vp-clay-card flex items-center justify-between gap-3 rounded-2xl border bg-[var(--vp-secondary)] px-4 py-3 text-xs font-medium text-[var(--vp-text)]"
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss message"
                className="text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <PwaInstallModal />
      <MissingFileModal />
    </div>
  );
}
