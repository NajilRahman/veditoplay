"use client";

import React, { useRef, useState } from "react";
import {
  AspectRatioOption,
  DisplayMode,
  RotationDegrees,
  SubtitlePosition,
} from "@/types/video";
import {
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  FlipVertical2,
  Gauge,
  Maximize2,
  RotateCw,
  Sliders,
  Sparkles,
  Subtitles,
  Trash2,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { useVedito } from "@/context/VeditoProvider";
import { SUBTITLE_ACCEPT_ATTRIBUTE } from "@/lib/file-system";

type MenuSection =
  | "root"
  | "display"
  | "aspect"
  | "speed"
  | "subtitles"
  | "audio"
  | "adjust"
  | "effects";

interface PlayerSettingsMenuProps {
  open: boolean;
  onClose: () => void;
}

const DISPLAY_MODES: Array<{ value: DisplayMode; label: string; desc: string }> = [
  { value: "auto", label: "Auto", desc: "Default browser fit" },
  { value: "fit", label: "Fit", desc: "Show entire frame, keep ratio" },
  { value: "fill", label: "Fill", desc: "Fill frame, crop excess" },
  { value: "stretch", label: "Stretch", desc: "Fill frame ignoring ratio" },
  { value: "zoom", label: "Zoom", desc: "Enlarge video (1.22x)" },
  { value: "center", label: "Center", desc: "Original pixel size" },
];

const ASPECT_RATIOS: AspectRatioOption[] = [
  "auto",
  "1:1",
  "4:3",
  "16:9",
  "16:10",
  "21:9",
  "custom",
];

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3, 4];

export function PlayerSettingsMenu({
  open,
  onClose,
}: PlayerSettingsMenuProps) {
  const { player, pushToast } = useVedito();
  const [section, setSection] = useState<MenuSection>("root");
  const subInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleSubtitleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const track = await player.loadSubtitleFile(file);
      pushToast(
        `Loaded ${track.format.toUpperCase()} subtitles: ${track.label} (${track.cues.length} cues)`,
        "success"
      );
    } catch {
      pushToast("Could not parse subtitle file.", "error");
    }
    e.target.value = "";
  };

  const renderHeader = (title: string) => (
    <div className="flex items-center justify-between border-b border-[var(--vp-border)] px-3.5 py-2.5">
      <div className="flex items-center gap-2">
        {section !== "root" && (
          <button
            type="button"
            onClick={() => setSection("root")}
            aria-label="Back to player settings menu"
            className="rounded-md p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--vp-text)]">
          {title}
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close player settings"
        className="rounded-md p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)] hover:text-[var(--vp-text)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <div
      className="vp-clay-modal fixed inset-x-3 bottom-20 z-40 max-h-[72vh] overflow-y-auto rounded-2xl border bg-[var(--vp-secondary)]/95 backdrop-blur md:absolute md:inset-x-auto md:bottom-16 md:right-3 md:w-80 md:max-h-[calc(100%-5.5rem)]"
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="Player Settings"
    >
      <input
        ref={subInputRef}
        type="file"
        accept={SUBTITLE_ACCEPT_ATTRIBUTE}
        onChange={handleSubtitleUpload}
        className="hidden"
      />

      {section === "root" && (
        <>
          {renderHeader("Player Settings")}
          <div className="divide-y divide-[var(--vp-border)]/60 p-1.5 text-sm">
            <button
              type="button"
              onClick={() => setSection("display")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Maximize2 className="h-4 w-4 text-[var(--vp-accent)]" />
                Display Mode
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)] capitalize">
                {player.displaySettings.displayMode}
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("aspect")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Maximize2 className="h-4 w-4 text-[var(--vp-accent)]" />
                Aspect Ratio
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)] uppercase">
                {player.displaySettings.aspectRatio}
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("speed")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Gauge className="h-4 w-4 text-[var(--vp-accent)]" />
                Playback Speed
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)]">
                {player.playbackSpeed}x
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("subtitles")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Subtitles className="h-4 w-4 text-[var(--vp-accent)]" />
                Subtitles
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)]">
                {player.activeSubtitleTrack
                  ? player.subtitleStyle.enabled
                    ? "On"
                    : "Paused"
                  : `${player.subtitleTracks.length} loaded`}
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("audio")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Volume2 className="h-4 w-4 text-[var(--vp-accent)]" />
                Audio &amp; Sync
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)]">
                {Math.round(player.volume * 100)}%
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("adjust")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Sliders className="h-4 w-4 text-[var(--vp-accent)]" />
                Video Adjust
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)]">
                Color
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSection("effects")}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[var(--vp-surface)]"
            >
              <span className="flex items-center gap-2.5 text-[var(--vp-text)]">
                <Sparkles className="h-4 w-4 text-[var(--vp-accent)]" />
                Video Effects &amp; Transform
              </span>
              <span className="flex items-center gap-1 text-xs text-[var(--vp-text-secondary)]">
                {player.displaySettings.rotation}°
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </>
      )}

      {section === "display" && (
        <>
          {renderHeader("Display Mode")}
          <div className="space-y-1 p-2">
            {DISPLAY_MODES.map((m) => {
              const active = player.displaySettings.displayMode === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() =>
                    player.setDisplaySettings((prev) => ({
                      ...prev,
                      displayMode: m.value,
                    }))
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)] border border-[var(--vp-accent)]/40"
                      : "text-[var(--vp-text)] hover:bg-[var(--vp-surface)] border border-transparent"
                  }`}
                >
                  <div>
                    <div className="font-semibold">{m.label}</div>
                    <div className="text-[11px] text-[var(--vp-text-secondary)]">
                      {m.desc}
                    </div>
                  </div>
                  {active && <span className="font-bold">✓</span>}
                </button>
              );
            })}
          </div>
        </>
      )}

      {section === "aspect" && (
        <>
          {renderHeader("Aspect Ratio")}
          <div className="space-y-2 p-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              {ASPECT_RATIOS.map((ratio) => {
                const active = player.displaySettings.aspectRatio === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() =>
                      player.setDisplaySettings((prev) => ({
                        ...prev,
                        aspectRatio: ratio,
                      }))
                    }
                    className={`rounded-lg border px-2 py-2 text-xs font-medium uppercase ${
                      active
                        ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                        : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                    }`}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>
            {player.displaySettings.aspectRatio === "custom" && (
              <div className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-2.5 text-xs">
                <div className="mb-1.5 font-medium text-[var(--vp-text-secondary)]">
                  Custom Ratio (W : H)
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={player.displaySettings.customAspectWidth}
                    onChange={(e) =>
                      player.setDisplaySettings((prev) => ({
                        ...prev,
                        customAspectWidth: Math.max(1, Number(e.target.value) || 1),
                      }))
                    }
                    aria-label="Custom aspect width"
                    className="w-full rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 text-center text-[var(--vp-text)]"
                  />
                  <span>:</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={player.displaySettings.customAspectHeight}
                    onChange={(e) =>
                      player.setDisplaySettings((prev) => ({
                        ...prev,
                        customAspectHeight: Math.max(
                          1,
                          Number(e.target.value) || 1
                        ),
                      }))
                    }
                    aria-label="Custom aspect height"
                    className="w-full rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 text-center text-[var(--vp-text)]"
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {section === "speed" && (
        <>
          {renderHeader("Playback Speed")}
          <div className="space-y-3 p-3">
            <div className="grid grid-cols-5 gap-1.5">
              {SPEEDS.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => player.setPlaybackSpeed(rate)}
                  className={`rounded-md border py-1.5 text-xs font-medium ${
                    player.playbackSpeed === rate
                      ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                      : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-[var(--vp-text-secondary)]">
                <span>Fine Control</span>
                <span className="font-mono text-[var(--vp-text)]">
                  {player.playbackSpeed.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0.25}
                max={4}
                step={0.05}
                value={player.playbackSpeed}
                onChange={(e) => player.setPlaybackSpeed(Number(e.target.value))}
                className="vp-slider w-full"
                aria-label="Playback speed slider"
              />
            </div>
          </div>
        </>
      )}

      {section === "subtitles" && (
        <>
          {renderHeader("Subtitles (.VTT / .SRT)")}
          <div className="space-y-3 p-3 text-xs">
            <button
              type="button"
              onClick={() => subInputRef.current?.click()}
              className="vp-clay-btn-primary flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--vp-accent)] px-3 py-2 font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              <Upload className="h-3.5 w-3.5" />
              Load .VTT or .SRT File
            </button>

            {player.subtitleTracks.length > 0 ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[var(--vp-text-secondary)]">
                  <span>Tracks</span>
                  <button
                    type="button"
                    onClick={() =>
                      player.setSubtitleStyle((prev) => ({
                        ...prev,
                        enabled: !prev.enabled,
                      }))
                    }
                    className="text-[var(--vp-accent)] hover:underline"
                  >
                    {player.subtitleStyle.enabled ? "Disable" : "Enable"}
                  </button>
                </div>
                {player.subtitleTracks.map((tr) => {
                  const selected = player.activeSubtitleId === tr.id;
                  return (
                    <div
                      key={tr.id}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                        selected
                          ? "border-[var(--vp-accent)]/60 bg-[var(--vp-accent-muted)]"
                          : "border-[var(--vp-border)] bg-[var(--vp-surface)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          player.setActiveSubtitleId(tr.id);
                          player.setSubtitleStyle((prev) => ({
                            ...prev,
                            enabled: true,
                          }));
                        }}
                        className="flex-1 truncate text-left font-medium text-[var(--vp-text)]"
                      >
                        {tr.label}{" "}
                        <span className="text-[10px] uppercase text-[var(--vp-text-secondary)]">
                          ({tr.format})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => player.removeSubtitleTrack(tr.id)}
                        aria-label={`Remove ${tr.label}`}
                        className="ml-2 text-[var(--vp-text-secondary)] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-2.5 text-[11px] text-[var(--vp-text-secondary)]">
                No subtitle track loaded. SRT files are automatically converted
                to WebVTT in your browser.
              </p>
            )}

            <div className="space-y-2 border-t border-[var(--vp-border)] pt-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                  <span>Text Size</span>
                  <span>{player.subtitleStyle.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={38}
                  value={player.subtitleStyle.fontSize}
                  onChange={(e) =>
                    player.setSubtitleStyle((prev) => ({
                      ...prev,
                      fontSize: Number(e.target.value),
                    }))
                  }
                  className="vp-slider w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[var(--vp-text-secondary)]">
                    Text Color
                  </span>
                  <input
                    type="color"
                    value={player.subtitleStyle.color}
                    onChange={(e) =>
                      player.setSubtitleStyle((prev) => ({
                        ...prev,
                        color: e.target.value,
                      }))
                    }
                    className="mt-1 h-7 w-full cursor-pointer rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] p-0.5"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--vp-text-secondary)]">
                    Bg Color
                  </span>
                  <input
                    type="color"
                    value={player.subtitleStyle.backgroundColor}
                    onChange={(e) =>
                      player.setSubtitleStyle((prev) => ({
                        ...prev,
                        backgroundColor: e.target.value,
                      }))
                    }
                    className="mt-1 h-7 w-full cursor-pointer rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] p-0.5"
                  />
                </label>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                  <span>Background Opacity</span>
                  <span>
                    {Math.round(player.subtitleStyle.backgroundOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={player.subtitleStyle.backgroundOpacity}
                  onChange={(e) =>
                    player.setSubtitleStyle((prev) => ({
                      ...prev,
                      backgroundOpacity: Number(e.target.value),
                    }))
                  }
                  className="vp-slider w-full"
                />
              </div>

              <div>
                <span className="mb-1 block text-[var(--vp-text-secondary)]">
                  Position
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(["bottom", "middle", "top"] as SubtitlePosition[]).map(
                    (pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() =>
                          player.setSubtitleStyle((prev) => ({
                            ...prev,
                            position: pos,
                          }))
                        }
                        className={`rounded border py-1 capitalize ${
                          player.subtitleStyle.position === pos
                            ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                            : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                        }`}
                      >
                        {pos}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                  <span>Subtitle Delay</span>
                  <span className="font-mono text-[var(--vp-text)]">
                    {player.subtitleStyle.delaySeconds >= 0 ? "+" : ""}
                    {player.subtitleStyle.delaySeconds.toFixed(2)}s
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      player.updateSubtitleDelay(
                        player.subtitleStyle.delaySeconds - 0.5
                      )
                    }
                    className="rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 hover:bg-[var(--vp-surface-hover)]"
                  >
                    -0.5s
                  </button>
                  <input
                    type="range"
                    min={-10}
                    max={10}
                    step={0.25}
                    value={player.subtitleStyle.delaySeconds}
                    onChange={(e) =>
                      player.updateSubtitleDelay(Number(e.target.value))
                    }
                    className="vp-slider flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      player.updateSubtitleDelay(
                        player.subtitleStyle.delaySeconds + 0.5
                      )
                    }
                    className="rounded border border-[var(--vp-border)] bg-[var(--vp-surface)] px-2 py-1 hover:bg-[var(--vp-surface-hover)]"
                  >
                    +0.5s
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {section === "audio" && (
        <>
          {renderHeader("Audio & Sync")}
          <div className="space-y-3 p-3 text-xs">
            <div>
              <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                <span>Volume</span>
                <span>{Math.round(player.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={player.muted ? 0 : player.volume}
                onChange={(e) => player.setVolume(Number(e.target.value))}
                className="vp-slider w-full"
              />
            </div>

            <div className="border-t border-[var(--vp-border)] pt-2.5">
              <div className="mb-1.5 font-medium text-[var(--vp-text)]">
                Audio Track
              </div>
              {player.audioTracks.length > 0 ? (
                <div className="space-y-1">
                  {player.audioTracks.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => player.selectAudioTrack(track.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left ${
                        track.enabled
                          ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                          : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                      }`}
                    >
                      <span>{track.label}</span>
                      <span className="text-[10px] uppercase">
                        {track.language}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-bg)] p-2 text-[11px] text-[var(--vp-text-secondary)]">
                  {player.audioTrackSupported
                    ? "Default single audio stream active."
                    : "Multi-track audio switching is not exposed by this browser engine for standard HTML5 video elements."}
                </p>
              )}
            </div>

            <div className="border-t border-[var(--vp-border)] pt-2.5">
              <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                <span>Audio Delay (Web Audio)</span>
                <span className="font-mono text-[var(--vp-text)]">
                  +{player.audioDelayMs} ms
                </span>
              </div>
              {player.audioDelaySupported ? (
                <>
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step={50}
                    value={player.audioDelayMs}
                    onChange={(e) =>
                      player.setAudioDelayMs(Number(e.target.value))
                    }
                    className="vp-slider w-full"
                  />
                  <p className="mt-1 text-[10px] text-[var(--vp-text-secondary)]">
                    Browser streams support positive audio delay (0–2000 ms).
                    To advance captions earlier, use negative Subtitle Delay.
                  </p>
                </>
              ) : (
                <p className="text-[11px] text-[var(--vp-text-secondary)]">
                  Web Audio API delay is unavailable in this browser.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {section === "adjust" && (
        <>
          {renderHeader("Video Adjust")}
          <div className="space-y-3 p-3 text-xs">
            {[
              {
                label: "Brightness",
                key: "brightness" as const,
                min: 50,
                max: 150,
                unit: "%",
              },
              {
                label: "Contrast",
                key: "contrast" as const,
                min: 50,
                max: 150,
                unit: "%",
              },
              {
                label: "Saturation",
                key: "saturation" as const,
                min: 0,
                max: 200,
                unit: "%",
              },
              {
                label: "Grayscale",
                key: "grayscale" as const,
                min: 0,
                max: 100,
                unit: "%",
              },
              {
                label: "Hue",
                key: "hue" as const,
                min: -180,
                max: 180,
                unit: "°",
              },
            ].map((item) => (
              <div key={item.key}>
                <div className="mb-1 flex justify-between text-[var(--vp-text-secondary)]">
                  <span>{item.label}</span>
                  <span className="font-mono text-[var(--vp-text)]">
                    {player.adjustments[item.key]}
                    {item.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  value={player.adjustments[item.key]}
                  onChange={(e) =>
                    player.setAdjustments((prev) => ({
                      ...prev,
                      [item.key]: Number(e.target.value),
                    }))
                  }
                  className="vp-slider w-full"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={player.resetAdjustments}
              className="w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] py-2 font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
            >
              Reset Color Adjustments
            </button>
          </div>
        </>
      )}

      {section === "effects" && (
        <>
          {renderHeader("Transform & Effects")}
          <div className="space-y-3 p-3 text-xs">
            <div>
              <div className="mb-1.5 text-[var(--vp-text-secondary)]">
                Rotation
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([0, 90, 180, 270] as RotationDegrees[]).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() =>
                      player.setDisplaySettings((prev) => ({
                        ...prev,
                        rotation: deg,
                      }))
                    }
                    className={`inline-flex items-center justify-center gap-1 rounded-md border py-1.5 font-medium ${
                      player.displaySettings.rotation === deg
                        ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                        : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                    }`}
                  >
                    <RotateCw className="h-3 w-3" />
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  player.setDisplaySettings((prev) => ({
                    ...prev,
                    flipHorizontal: !prev.flipHorizontal,
                  }))
                }
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 font-medium ${
                  player.displaySettings.flipHorizontal
                    ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                    : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Mirror H
              </button>
              <button
                type="button"
                onClick={() =>
                  player.setDisplaySettings((prev) => ({
                    ...prev,
                    flipVertical: !prev.flipVertical,
                  }))
                }
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 font-medium ${
                  player.displaySettings.flipVertical
                    ? "border-[var(--vp-accent)] bg-[var(--vp-accent-muted)] text-[var(--vp-accent)]"
                    : "border-[var(--vp-border)] bg-[var(--vp-surface)] text-[var(--vp-text)]"
                }`}
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
                Mirror V
              </button>
            </div>

            <button
              type="button"
              onClick={player.resetDisplaySettings}
              className="w-full rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] py-2 font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
            >
              Reset Display &amp; Transform
            </button>
          </div>
        </>
      )}
    </div>
  );
}
