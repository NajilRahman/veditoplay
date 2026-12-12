"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FolderSync,
  Keyboard,
  Laptop,
  Monitor,
  Settings,
  Shield,
  Sliders,
  Smartphone,
  Subtitles,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import {
  AppLanguage,
  AppTheme,
  ExplorerSortDirection,
  ExplorerSortField,
  ExplorerViewMode,
  ResumeBehavior,
} from "@/types/settings";
import {
  AspectRatioOption,
  DisplayMode,
  SubtitlePosition,
} from "@/types/video";

type SettingsTab =
  | "general"
  | "player"
  | "audio"
  | "subtitles"
  | "files"
  | "pwa"
  | "privacy"
  | "shortcuts";

const SHORTCUTS = [
  { key: "Space", action: "Play / Pause" },
  { key: "Left Arrow", action: "Seek backward 10 seconds" },
  { key: "Right Arrow", action: "Seek forward 10 seconds" },
  { key: "Up Arrow", action: "Increase volume (+5%)" },
  { key: "Down Arrow", action: "Decrease volume (-5%)" },
  { key: "M", action: "Mute / Unmute audio" },
  { key: "F", action: "Toggle Fullscreen" },
  { key: "C", action: "Toggle Subtitles" },
  { key: "P", action: "Toggle Picture-in-Picture (where supported)" },
  { key: "Escape", action: "Exit fullscreen or close open menus" },
];

export function SettingsWorkspace() {
  const {
    t,
    settings,
    updateSettings,
    pwa,
    fileAccess,
    clearHistoryData,
    clearPlaylistsData,
    resetPreferencesData,
    clearSavedFoldersData,
    pushToast,
  } = useVedito();

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Settings }> = [
    { id: "general", label: t.settings.general, icon: Settings },
    { id: "player", label: t.settings.player, icon: Sliders },
    { id: "audio", label: t.settings.audio, icon: Volume2 },
    { id: "subtitles", label: t.settings.subtitles, icon: Subtitles },
    { id: "files", label: t.settings.files, icon: Monitor },
    { id: "pwa", label: t.settings.pwa, icon: Download },
    { id: "privacy", label: t.settings.privacy, icon: Shield },
    { id: "shortcuts", label: t.settings.shortcuts, icon: Keyboard },
  ];

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[var(--vp-text)]">
          {t.settings.title}
        </h1>
        <p className="text-xs text-[var(--vp-text-secondary)]">
          All preferences are stored locally in your browser. Changes take
          effect immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Category Tabs */}
        <nav
          aria-label="Settings Categories"
          className="flex flex-row gap-1 overflow-x-auto md:col-span-4 md:flex-col lg:col-span-3"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-all ${
                  active
                    ? "vp-clay-btn-primary bg-[var(--vp-accent)] text-[#17191D] font-semibold"
                    : "border border-transparent text-[var(--vp-text-secondary)] hover:bg-[var(--vp-secondary)] hover:text-[var(--vp-text)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        <div className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-6 md:col-span-8 lg:col-span-9">
          {activeTab === "general" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                General Settings
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Application Theme
                  </span>
                  <select
                    value={settings.general.theme}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          theme: e.target.value as AppTheme,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="dark">Graphite Dark (Default)</option>
                    <option value="midnight">Midnight Onyx</option>
                    <option value="light">Studio Light</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Interface Language
                  </span>
                  <select
                    value={settings.general.language}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        general: {
                          ...prev.general,
                          language: e.target.value as AppLanguage,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                  </select>
                </label>
              </div>

              <ToggleRow
                label="Remember last opened page"
                description="Show a quick link to return to your last used workspace view from the homepage."
                checked={settings.general.rememberLastPage}
                onChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    general: { ...prev.general, rememberLastPage: checked },
                  }))
                }
              />

              <ToggleRow
                label="Save playback history"
                description="Record recently played filenames and resume positions locally in IndexedDB."
                checked={settings.general.savePlaybackHistory}
                onChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    general: { ...prev.general, savePlaybackHistory: checked },
                  }))
                }
              />
            </div>
          )}

          {activeTab === "player" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Player Defaults
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default Display Mode
                  </span>
                  <select
                    value={settings.player.defaultDisplayMode}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        player: {
                          ...prev.player,
                          defaultDisplayMode: e.target.value as DisplayMode,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="auto">Auto</option>
                    <option value="fit">Fit (Preserve aspect)</option>
                    <option value="fill">Fill (Crop excess)</option>
                    <option value="stretch">Stretch</option>
                    <option value="zoom">Zoom</option>
                    <option value="center">Center (Original size)</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default Aspect Ratio
                  </span>
                  <select
                    value={settings.player.defaultAspectRatio}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        player: {
                          ...prev.player,
                          defaultAspectRatio: e.target
                            .value as AspectRatioOption,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="auto">Auto</option>
                    <option value="16:9">16:9</option>
                    <option value="16:10">16:10</option>
                    <option value="4:3">4:3</option>
                    <option value="21:9">21:9</option>
                    <option value="1:1">1:1</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default Playback Speed
                  </span>
                  <select
                    value={settings.player.defaultPlaybackSpeed}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        player: {
                          ...prev.player,
                          defaultPlaybackSpeed: Number(e.target.value),
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}x
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="font-medium text-[var(--vp-text)]">
                    Resume Playback
                  </span>
                  <select
                    value={settings.player.resumeBehavior}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        player: {
                          ...prev.player,
                          resumeBehavior: e.target.value as ResumeBehavior,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="ask">Ask before resuming</option>
                    <option value="always">Always resume automatically</option>
                    <option value="never">Always start from beginning</option>
                  </select>
                </label>
              </div>

              <ToggleRow
                label="Auto-hide player controls"
                description="Fade out control bars during active playback when the pointer is idle."
                checked={settings.player.autoHideControls}
                onChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    player: { ...prev.player, autoHideControls: checked },
                  }))
                }
              />

              {settings.player.autoHideControls && (
                <div className="text-xs">
                  <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                    <span>Idle delay before hiding controls</span>
                    <span className="font-mono text-[var(--vp-text)]">
                      {settings.player.autoHideDelaySeconds}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={1}
                    value={settings.player.autoHideDelaySeconds}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        player: {
                          ...prev.player,
                          autoHideDelaySeconds: Number(e.target.value),
                        },
                      }))
                    }
                    className="vp-slider w-full"
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === "audio" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Audio Preferences
              </h2>

              <div className="text-xs">
                <div className="mb-1 flex justify-between text-[var(--vp-text)]">
                  <span className="font-medium">Default Volume</span>
                  <span className="font-mono">
                    {Math.round(settings.audio.defaultVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.audio.defaultVolume}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      audio: {
                        ...prev.audio,
                        defaultVolume: Number(e.target.value),
                      },
                    }))
                  }
                  className="vp-slider w-full"
                />
              </div>

              <ToggleRow
                label="Start videos muted"
                description="Launch newly loaded videos with audio muted by default."
                checked={settings.audio.startMuted}
                onChange={(checked) =>
                  updateSettings((prev) => ({
                    ...prev,
                    audio: { ...prev.audio, startMuted: checked },
                  }))
                }
              />

              <div className="text-xs">
                <div className="mb-1 flex justify-between text-[var(--vp-text)]">
                  <span className="font-medium">Default Audio Delay</span>
                  <span className="font-mono">
                    +{settings.audio.audioDelayMs} ms
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2000}
                  step={50}
                  value={settings.audio.audioDelayMs}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      audio: {
                        ...prev.audio,
                        audioDelayMs: Number(e.target.value),
                      },
                    }))
                  }
                  className="vp-slider w-full"
                />
                <p className="mt-1 text-[11px] text-[var(--vp-text-secondary)]">
                  Uses the Web Audio API DelayNode to delay audio output when
                  needed.
                </p>
              </div>
            </div>
          )}

          {activeTab === "subtitles" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Default Subtitle Appearance
              </h2>

              <div className="text-xs">
                <div className="mb-1 flex justify-between text-[var(--vp-text)]">
                  <span className="font-medium">Default Font Size</span>
                  <span className="font-mono">
                    {settings.subtitles.defaultFontSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={36}
                  value={settings.subtitles.defaultFontSize}
                  onChange={(e) =>
                    updateSettings((prev) => ({
                      ...prev,
                      subtitles: {
                        ...prev.subtitles,
                        defaultFontSize: Number(e.target.value),
                      },
                    }))
                  }
                  className="vp-slider w-full"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Text Color
                  </span>
                  <input
                    type="color"
                    value={settings.subtitles.defaultColor}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        subtitles: {
                          ...prev.subtitles,
                          defaultColor: e.target.value,
                        },
                      }))
                    }
                    className="mt-1.5 h-9 w-full cursor-pointer rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1"
                  />
                </label>

                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Background Color
                  </span>
                  <input
                    type="color"
                    value={settings.subtitles.defaultBackgroundColor}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        subtitles: {
                          ...prev.subtitles,
                          defaultBackgroundColor: e.target.value,
                        },
                      }))
                    }
                    className="mt-1.5 h-9 w-full cursor-pointer rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] p-1"
                  />
                </label>

                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default Position
                  </span>
                  <select
                    value={settings.subtitles.defaultPosition}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        subtitles: {
                          ...prev.subtitles,
                          defaultPosition: e.target.value as SubtitlePosition,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="bottom">Bottom</option>
                    <option value="middle">Middle</option>
                    <option value="top">Top</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {activeTab === "files" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Files &amp; Folder Permissions
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default View
                  </span>
                  <select
                    value={settings.files.defaultView}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        files: {
                          ...prev.files,
                          defaultView: e.target.value as ExplorerViewMode,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="grid">Grid</option>
                    <option value="list">List</option>
                  </select>
                </label>

                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Default Sort
                  </span>
                  <select
                    value={settings.files.defaultSortField}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        files: {
                          ...prev.files,
                          defaultSortField: e.target.value as ExplorerSortField,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="name">Name</option>
                    <option value="date">Date</option>
                    <option value="size">Size</option>
                  </select>
                </label>

                <label className="block">
                  <span className="font-medium text-[var(--vp-text)]">
                    Sort Order
                  </span>
                  <select
                    value={settings.files.defaultSortDirection}
                    onChange={(e) =>
                      updateSettings((prev) => ({
                        ...prev,
                        files: {
                          ...prev.files,
                          defaultSortDirection: e.target
                            .value as ExplorerSortDirection,
                        },
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-2 text-xs text-[var(--vp-text)]"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </label>
              </div>

              <div className="border-t border-[var(--vp-border)] pt-4">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[var(--vp-text)]">
                    Connected Folders ({fileAccess.folders.length})
                  </h3>
                  {fileAccess.folders.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSavedFoldersData}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Forget All Folders
                    </button>
                  )}
                </div>

                {fileAccess.folders.length === 0 ? (
                  <p className="text-xs text-[var(--vp-text-secondary)]">
                    No persistent folders authorized. Open Files (This PC) to
                    connect a local video folder.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {fileAccess.folders.map((folder) => (
                      <div
                        key={folder.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] px-3 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[var(--vp-text)]">
                            {folder.name}
                          </div>
                          <div className="text-[11px] capitalize text-[var(--vp-text-secondary)]">
                            Status: {folder.permission}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileAccess.reconnectFolder(folder.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2.5 py-1 text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                          >
                            <FolderSync className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                            Reconnect
                          </button>
                          <button
                            type="button"
                            onClick={() => fileAccess.forgetFolder(folder.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2.5 py-1 text-red-400 hover:bg-[var(--vp-surface-hover)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Forget
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "pwa" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                PWA Installation &amp; Offline App Shell
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-3.5">
                  <div className="text-[var(--vp-text-secondary)]">
                    Installation Status
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-[var(--vp-text)]">
                    {pwa.isInstalled ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Installed (Standalone)
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 text-[var(--vp-accent)]" />
                        Browser Tab (Not Installed)
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-3.5">
                  <div className="text-[var(--vp-text-secondary)]">
                    Network &amp; Service Worker
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-[var(--vp-text)]">
                    {pwa.isOnline ? (
                      <>
                        <Wifi className="h-4 w-4 text-emerald-400" />
                        Online {pwa.swReady ? "• App Shell Cached" : ""}
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-4 w-4 text-[var(--vp-accent)]" />
                        Offline Mode (Cached UI)
                      </>
                    )}
                  </div>
                </div>
              </div>

              {!pwa.isInstalled && (
                <button
                  type="button"
                  onClick={() => pwa.triggerInstall()}
                  className="vp-clay-btn-primary inline-flex items-center gap-2 rounded-xl bg-[var(--vp-accent)] px-4 py-2.5 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                >
                  <Download className="h-4 w-4" />
                  Install VeditoPlay
                </button>
              )}

              <div className="space-y-2.5 text-xs text-[var(--vp-text-secondary)]">
                <div className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-3">
                  <div className="flex items-center gap-2 font-semibold text-[var(--vp-text)]">
                    <Laptop className="h-4 w-4 text-[var(--vp-accent)]" />
                    Desktop (Windows / macOS / ChromeOS)
                  </div>
                  <p className="mt-1">
                    Use Chrome or Edge and click the install button in the
                    address bar or &ldquo;Install VeditoPlay&rdquo; above.
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-3">
                  <div className="flex items-center gap-2 font-semibold text-[var(--vp-text)]">
                    <Smartphone className="h-4 w-4 text-[var(--vp-accent)]" />
                    Android &amp; iOS
                  </div>
                  <p className="mt-1">
                    On Android Chrome tap ⋮ → Install app. On iPhone/iPad
                    Safari tap Share → Add to Home Screen.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Privacy &amp; Local Data
              </h2>
              <p className="text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                VeditoPlay plays local files directly on your device without any
                backend or cloud database. Manage your locally stored metadata
                below.
              </p>

              <div className="space-y-2.5">
                <DangerActionRow
                  title="Clear Playback History"
                  description="Removes all recently played entries and saved resume timestamps."
                  buttonLabel="Clear History"
                  onClick={clearHistoryData}
                />
                <DangerActionRow
                  title="Clear Playlists"
                  description="Deletes all locally created playlists and queued file references."
                  buttonLabel="Clear Playlists"
                  onClick={clearPlaylistsData}
                />
                <DangerActionRow
                  title="Reset Local Preferences"
                  description="Restores theme, player defaults, subtitle styling, and explorer settings."
                  buttonLabel="Reset Preferences"
                  onClick={resetPreferencesData}
                />
                <DangerActionRow
                  title="Remove Saved Folder Handles"
                  description="Clears all remembered directory permissions stored in IndexedDB."
                  buttonLabel="Remove Handles"
                  onClick={clearSavedFoldersData}
                />
              </div>

              <button
                type="button"
                onClick={async () => {
                  await clearHistoryData();
                  await clearPlaylistsData();
                  await clearSavedFoldersData();
                  resetPreferencesData();
                  pushToast("All local VeditoPlay data cleared.", "info");
                }}
                className="mt-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20"
              >
                Clear All Local Data
              </button>
            </div>
          )}

          {activeTab === "shortcuts" && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--vp-text)]">
                Keyboard Shortcuts
              </h2>
              <p className="text-xs text-[var(--vp-text-secondary)]">
                Active inside the Player workspace when a video is loaded.
              </p>
              <div className="divide-y divide-[var(--vp-border)] rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)]">
                {SHORTCUTS.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-[var(--vp-text)]">{s.action}</span>
                    <kbd className="vp-clay-btn-secondary rounded-lg border bg-[var(--vp-surface)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--vp-accent)]">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="vp-clay-inset flex items-center justify-between gap-4 rounded-xl border bg-[var(--vp-bg)] px-4 py-3">
      <div>
        <div className="text-xs font-semibold text-[var(--vp-text)]">
          {label}
        </div>
        <div className="text-[11px] text-[var(--vp-text-secondary)]">
          {description}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          checked ? "bg-[var(--vp-accent)]" : "bg-[var(--vp-surface)]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function DangerActionRow({
  title,
  description,
  buttonLabel,
  onClick,
}: {
  title: string;
  description: string;
  buttonLabel: string;
  onClick: () => void;
}) {
  return (
    <div className="vp-clay-inset flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-[var(--vp-bg)] px-4 py-3">
      <div>
        <div className="text-xs font-semibold text-[var(--vp-text)]">
          {title}
        </div>
        <div className="text-[11px] text-[var(--vp-text-secondary)]">
          {description}
        </div>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--vp-text)] hover:border-red-500/50 hover:text-red-400"
      >
        {buttonLabel}
      </button>
    </div>
  );
}
