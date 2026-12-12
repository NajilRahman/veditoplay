"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Columns2,
  FolderOpen,
  Heart,
  ListMusic,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Settings,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { WelcomeAccessCard } from "@/components/explorer/WelcomeAccessCard";
import { PlayerSettingsMenu } from "@/components/player/PlayerSettingsMenu";
import { useVedito } from "@/context/VeditoProvider";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { collectDroppedVideos } from "@/lib/file-system";
import { computeVideoStageStyles, formatDuration } from "@/lib/video-utils";

function hexToRgba(hex: string, opacity: number): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(0,0,0,${opacity})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function VideoPlayerWorkspace() {
  const {
    settings,
    hasWelcomed,
    markWelcomed,
    fileAccess,
    player,
    queue,
    queueIndex,
    playlists,
    recent,
    openVideosAndPlay,
    chooseFolderWithFeedback,
    playVideoItem,
    playReference,
    playNextInQueue,
    playPreviousInQueue,
    isFavorite,
    toggleFavorite,
    addVideosToPlaylist,
    pushToast,
  } = useVedito();

  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [queueDrawerOpen, setQueueDrawerOpen] = useState(false);
  const [playlistPickerOpen, setPlaylistPickerOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [hoverTime, setHoverTime] = useState<{
    time: number;
    leftPct: number;
  } | null>(null);

  const idleTimerRef = useRef<number | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);

  // Measure video stage with ResizeObserver
  useEffect(() => {
    const el = player.stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [player.stageRef, player.isTheaterMode, player.isFullscreen]);

  const showControlsTemporarily = useCallback(() => {
    setControlsVisible(true);
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (
      player.isPlaying &&
      settings.player.autoHideControls &&
      !settingsMenuOpen &&
      !queueDrawerOpen
    ) {
      idleTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, settings.player.autoHideDelaySeconds * 1000);
    }
  }, [
    player.isPlaying,
    queueDrawerOpen,
    settings.player.autoHideControls,
    settings.player.autoHideDelaySeconds,
    settingsMenuOpen,
  ]);

  useEffect(() => {
    if (!player.isPlaying || settingsMenuOpen || queueDrawerOpen) {
      setControlsVisible(true);
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }
    showControlsTemporarily();
    return () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [
    player.isPlaying,
    queueDrawerOpen,
    settingsMenuOpen,
    showControlsTemporarily,
  ]);

  // Keyboard shortcuts
  const shortcutHandlers = useMemo(
    () => ({
      enabled: Boolean(player.videoSrc),
      onTogglePlay: () => {
        showControlsTemporarily();
        player.togglePlay();
      },
      onSeekBackward: () => {
        showControlsTemporarily();
        player.seekBy(-10);
      },
      onSeekForward: () => {
        showControlsTemporarily();
        player.seekBy(10);
      },
      onVolumeUp: () => {
        showControlsTemporarily();
        player.setVolume(player.volume + 0.05);
      },
      onVolumeDown: () => {
        showControlsTemporarily();
        player.setVolume(player.volume - 0.05);
      },
      onToggleMute: () => {
        showControlsTemporarily();
        player.toggleMute();
      },
      onToggleFullscreen: () => {
        player.toggleFullscreen();
      },
      onToggleSubtitles: () => {
        player.setSubtitleStyle((prev) => ({
          ...prev,
          enabled: !prev.enabled,
        }));
      },
      onTogglePip: () => {
        player.togglePip();
      },
      onEscape: () => {
        setSettingsMenuOpen(false);
        setQueueDrawerOpen(false);
        setPlaylistPickerOpen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      },
    }),
    [player, showControlsTemporarily]
  );

  useKeyboardShortcuts(shortcutHandlers);

  // Compute real CSS video frame & transform styles
  const { frameStyle, videoStyle } = useMemo(
    () =>
      computeVideoStageStyles(
        player.displaySettings,
        player.adjustments,
        stageSize,
        player.naturalSize
      ),
    [
      player.adjustments,
      player.displaySettings,
      player.naturalSize,
      stageSize,
    ]
  );

  const handleStageDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    // Check if dropped files include .srt/.vtt subtitles
    const rawFiles = Array.from(e.dataTransfer.files ?? []);
    const subFile = rawFiles.find((f) => /\.(srt|vtt)$/i.test(f.name));
    if (subFile) {
      await player.loadSubtitleFile(subFile);
      pushToast(`Loaded subtitles: ${subFile.name}`, "success");
    }

    const { videos, folders } = await collectDroppedVideos(e.dataTransfer);
    for (const folderHandle of folders) {
      await fileAccess.registerDroppedFolder(folderHandle);
    }
    if (videos.length > 0) {
      fileAccess.addVideoItemsToSession(videos);
      await playVideoItem(videos[0], { queue: videos });
    }
  };

  const handleTimelineScrub = (clientX: number) => {
    const bar = timelineRef.current;
    if (!bar || player.duration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    player.seekTo(ratio * player.duration);
  };

  const handleTimelineHover = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = timelineRef.current;
    if (!bar || player.duration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverTime({
      time: ratio * player.duration,
      leftPct: ratio * 100,
    });
  };

  const progressPercent =
    player.duration > 0
      ? Math.min(100, Math.max(0, (player.currentTime / player.duration) * 100))
      : 0;

  const isCurrFavorite = player.currentVideo
    ? isFavorite(player.currentVideo.id)
    : false;

  // Show welcome screen on first visit when no media or authorized folders exist yet
  const showWelcome =
    !hasWelcomed &&
    !player.videoSrc &&
    fileAccess.folders.length === 0 &&
    fileAccess.sessionVideos.length === 0;

  if (showWelcome) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4 sm:p-8">
        <WelcomeAccessCard />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${
        player.isTheaterMode ? "min-h-[calc(100vh-3.5rem)]" : "h-full"
      }`}
    >
      {/* Video Stage */}
      <div
        ref={player.stageRef}
        onMouseMove={showControlsTemporarily}
        onTouchStart={showControlsTemporarily}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleStageDrop}
        className={`relative flex w-full items-center justify-center overflow-hidden bg-[var(--vp-stage)] select-none ${
          player.isFullscreen
            ? "h-screen w-screen"
            : player.isTheaterMode
              ? "h-[78vh] min-h-[380px]"
              : player.videoSrc
                ? "aspect-video md:h-[calc(100vh-8.5rem)] md:min-h-[400px] md:aspect-auto"
                : "min-h-[290px] py-5 md:h-[calc(100vh-8.5rem)] md:min-h-[400px]"
        } ${
          !controlsVisible && player.isPlaying && player.videoSrc
            ? "cursor-none"
            : ""
        }`}
      >
        {isDragOver && (
          <div className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center border-2 border-dashed border-[var(--vp-accent)] bg-black/75">
            <Play className="h-10 w-10 text-[var(--vp-accent)]" />
            <p className="mt-2 text-sm font-semibold text-[#F5F5F5]">
              Drop video or subtitle (.srt/.vtt) file to load
            </p>
          </div>
        )}

        {/* Active Video Element */}
        {player.videoSrc ? (
          <div style={frameStyle} onClick={() => player.togglePlay()}>
            <video
              ref={player.videoRef}
              src={player.videoSrc}
              style={videoStyle}
              playsInline
              onLoadedMetadata={player.handleLoadedMetadata}
              onTimeUpdate={player.handleTimeUpdate}
              onPlay={() => player.setIsPlaying(true)}
              onPause={() => player.setIsPlaying(false)}
              onWaiting={() => player.setIsBuffering(true)}
              onCanPlay={() => player.setIsBuffering(false)}
              onEnded={() => {
                player.setIsPlaying(false);
                playNextInQueue();
              }}
              onError={player.handleVideoError}
            >
              {player.activeSubtitleTrack && (
                <track
                  key={player.activeSubtitleTrack.id}
                  kind="subtitles"
                  src={player.activeSubtitleTrack.vttUrl}
                  srcLang={player.activeSubtitleTrack.language}
                  label={player.activeSubtitleTrack.label}
                  default={player.isPip && player.subtitleStyle.enabled}
                />
              )}
            </video>
          </div>
        ) : (
          /* Empty Player State */
          <div className="vp-clay-card mx-4 flex max-w-lg flex-col items-center rounded-3xl border bg-[var(--vp-secondary)]/90 px-6 py-8 text-center">
            <div className="vp-clay-btn-secondary flex h-14 w-14 items-center justify-center rounded-2xl border bg-[var(--vp-surface)] text-[var(--vp-accent)]">
              <Play className="h-7 w-7 fill-current" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#F5F5F5] sm:text-xl">
              Select a video to begin watching
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A6ABB4] sm:text-sm">
              Open any video file from your device, drag &amp; drop onto this
              window, or browse an authorized folder in This PC.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => openVideosAndPlay(true)}
                className="vp-clay-btn-primary inline-flex items-center gap-2 rounded-2xl bg-[var(--vp-accent)] px-4 py-2.5 text-sm font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Open Video
              </button>
              <button
                type="button"
                onClick={() => chooseFolderWithFeedback("videos")}
                className="vp-clay-btn-secondary inline-flex items-center gap-2 rounded-2xl border bg-[#292D34] px-4 py-2.5 text-sm font-medium text-[#F5F5F5] hover:bg-[#31363F]"
              >
                <FolderOpen className="h-4 w-4 text-[var(--vp-accent)]" />
                Choose Folder
              </button>
            </div>
          </div>
        )}

        {/* Custom Styled Subtitle Overlay */}
        {player.videoSrc &&
          player.subtitleStyle.enabled &&
          player.activeCues.length > 0 && (
            <div
              className={`pointer-events-none absolute inset-x-4 z-20 flex justify-center ${
                player.subtitleStyle.position === "top"
                  ? "top-6"
                  : player.subtitleStyle.position === "middle"
                    ? "top-1/2 -translate-y-1/2"
                    : controlsVisible
                      ? "bottom-20 md:bottom-24"
                      : "bottom-6"
              }`}
            >
              <div
                className="max-w-3xl whitespace-pre-line rounded-md px-3 py-1.5 text-center font-medium leading-snug shadow-md"
                style={{
                  fontSize: `${player.subtitleStyle.fontSize}px`,
                  color: player.subtitleStyle.color,
                  backgroundColor: hexToRgba(
                    player.subtitleStyle.backgroundColor,
                    player.subtitleStyle.backgroundOpacity
                  ),
                }}
              >
                {player.activeCues.map((c) => c.text).join("\n")}
              </div>
            </div>
          )}

        {/* Resume Playback Prompt */}
        {player.resumePrompt && player.videoSrc && (
          <div className="absolute top-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)]/95 px-4 py-2 text-xs shadow-xl backdrop-blur">
            <span className="text-[var(--vp-text)]">
              Resume from{" "}
              <strong className="font-mono text-[var(--vp-accent)]">
                {formatDuration(player.resumePrompt.position)}
              </strong>
              ?
            </span>
            <button
              type="button"
              onClick={() => {
                player.seekTo(player.resumePrompt!.position);
                player.setResumePrompt(null);
              }}
              className="rounded-md bg-[var(--vp-accent)] px-2.5 py-1 font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                player.seekTo(0);
                player.setResumePrompt(null);
              }}
              className="rounded-md bg-[var(--vp-surface)] px-2.5 py-1 text-[var(--vp-text-secondary)] hover:text-[var(--vp-text)]"
            >
              Start Over
            </button>
          </div>
        )}

        {/* Buffering Spinner */}
        {player.isBuffering && player.videoSrc && !player.playbackError && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-[var(--vp-accent)]" />
          </div>
        )}

        {/* Playback Error Overlay */}
        {player.playbackError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 p-6">
            <div className="max-w-md rounded-xl border border-[var(--vp-border)] bg-[var(--vp-secondary)] p-5 text-center shadow-2xl">
              <AlertTriangle className="mx-auto h-9 w-9 text-[var(--vp-accent)]" />
              <h3 className="mt-3 text-base font-semibold text-[var(--vp-text)]">
                Cannot Play Video Format
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--vp-text-secondary)]">
                {player.playbackError}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => openVideosAndPlay(true)}
                  className="rounded-lg bg-[var(--vp-accent)] px-3.5 py-2 text-xs font-semibold text-[#17191D] hover:bg-[var(--vp-accent-hover)]"
                >
                  Open Another File
                </button>
                <Link
                  href="/files"
                  className="rounded-lg border border-[var(--vp-border)] bg-[var(--vp-surface)] px-3.5 py-2 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                >
                  Browse Files
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Top Overlay Title Bar inside Stage */}
        {player.videoSrc && (
          <div
            className={`absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/75 via-black/35 to-transparent px-4 py-3 transition-opacity duration-200 ${
              controlsVisible ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {player.currentVideo?.name}
              </p>
              {player.naturalSize.width > 0 && (
                <p className="text-[11px] text-white/70">
                  {player.naturalSize.width}×{player.naturalSize.height}
                  {player.currentVideo?.extension
                    ? ` • ${player.currentVideo.extension.toUpperCase().replace(".", "")}`
                    : ""}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  player.currentVideo && toggleFavorite(player.currentVideo)
                }
                aria-label={
                  isCurrFavorite ? "Remove from Favorites" : "Add to Favorites"
                }
                className="rounded-lg bg-black/45 p-2 text-white hover:bg-black/70"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isCurrFavorite ? "fill-[var(--vp-accent)] text-[var(--vp-accent)]" : ""
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setQueueDrawerOpen((v) => !v)}
                aria-label="Toggle Up Next Queue"
                className="rounded-lg bg-black/45 p-2 text-white hover:bg-black/70"
              >
                <ListMusic className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Touch-friendly center quick overlay controls on mobile */}
        {player.videoSrc && !player.playbackError && (
          <div
            className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-7 md:hidden transition-opacity duration-200 ${
              controlsVisible ? "opacity-100" : "opacity-0"
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                player.seekBy(-10);
              }}
              aria-label="Seek backward 10 seconds"
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur active:scale-95"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                player.togglePlay();
              }}
              aria-label={player.isPlaying ? "Pause" : "Play"}
              className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--vp-accent)] text-[#17191D] shadow-xl active:scale-95"
            >
              {player.isPlaying ? (
                <Pause className="h-7 w-7 fill-current" />
              ) : (
                <Play className="h-7 w-7 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                player.seekBy(10);
              }}
              aria-label="Seek forward 10 seconds"
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur active:scale-95"
            >
              <RotateCw className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Bottom Control Bar */}
        {player.videoSrc && (
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3 transition-opacity duration-200 ${
              controlsVisible ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {/* Interactive Timeline */}
            <div
              ref={timelineRef}
              onClick={(e) => handleTimelineScrub(e.clientX)}
              onMouseMove={handleTimelineHover}
              onMouseLeave={() => setHoverTime(null)}
              onTouchStart={(e) => {
                if (e.touches[0]) handleTimelineScrub(e.touches[0].clientX);
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) handleTimelineScrub(e.touches[0].clientX);
              }}
              role="slider"
              aria-label="Video Seek Timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(player.duration)}
              aria-valuenow={Math.round(player.currentTime)}
              tabIndex={0}
              className="group relative mb-2.5 flex h-5 cursor-pointer items-center touch-none"
            >
              {hoverTime && (
                <div
                  className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded bg-[#17191D] px-1.5 py-0.5 font-mono text-[11px] text-white shadow border border-[#383D46]"
                  style={{ left: `${hoverTime.leftPct}%` }}
                >
                  {formatDuration(hoverTime.time)}
                </div>
              )}
              <div className="relative h-1.5 w-full rounded-full bg-white/25 transition-all group-hover:h-2">
                <div
                  className="h-full rounded-full bg-[var(--vp-accent)]"
                  style={{ width: `${progressPercent}%` }}
                />
                <div
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--vp-accent)] bg-white shadow-md"
                  style={{ left: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Buttons Row */}
            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                <button
                  type="button"
                  onClick={player.togglePlay}
                  aria-label={player.isPlaying ? "Pause (Space)" : "Play (Space)"}
                  className="rounded-lg p-1.5 hover:bg-white/10"
                >
                  {player.isPlaying ? (
                    <Pause className="h-5 w-5 fill-current" />
                  ) : (
                    <Play className="h-5 w-5 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={playPreviousInQueue}
                  disabled={queue.length === 0}
                  aria-label="Previous video"
                  className="hidden sm:inline-flex rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-35"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => player.seekBy(-10)}
                  aria-label="Seek backward 10 seconds"
                  className="hidden sm:inline-flex rounded-lg p-1.5 hover:bg-white/10"
                  title="Seek -10s (Left Arrow)"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => player.seekBy(10)}
                  aria-label="Seek forward 10 seconds"
                  className="hidden sm:inline-flex rounded-lg p-1.5 hover:bg-white/10"
                  title="Seek +10s (Right Arrow)"
                >
                  <RotateCw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={playNextInQueue}
                  disabled={queue.length <= 1}
                  aria-label="Next video"
                  className="hidden sm:inline-flex rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-35"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <span className="ml-1 font-mono text-xs text-white/90 whitespace-nowrap">
                  {formatDuration(player.currentTime)}{" "}
                  <span className="text-white/50">/</span>{" "}
                  {formatDuration(player.duration)}
                </span>

                {/* Volume desktop */}
                <div className="ml-2 hidden items-center gap-1.5 md:flex">
                  <button
                    type="button"
                    onClick={player.toggleMute}
                    aria-label={player.muted ? "Unmute (M)" : "Mute (M)"}
                    className="rounded-lg p-1.5 hover:bg-white/10"
                  >
                    {player.muted || player.volume === 0 ? (
                      <VolumeX className="h-4 w-4 text-[var(--vp-accent)]" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={player.muted ? 0 : player.volume}
                    onChange={(e) => player.setVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="vp-slider w-20 accent-[var(--vp-accent)]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    player.setSubtitleStyle((prev) => ({
                      ...prev,
                      enabled: !prev.enabled,
                    }))
                  }
                  aria-label="Toggle Subtitles (C)"
                  title="Subtitles (C)"
                  className={`rounded-lg px-2 py-1 text-xs font-semibold hover:bg-white/10 ${
                    player.subtitleStyle.enabled && player.activeSubtitleTrack
                      ? "text-[var(--vp-accent)]"
                      : "text-white/80"
                  }`}
                >
                  <Subtitles className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsMenuOpen((v) => !v)}
                  aria-label="Player Settings"
                  title="Display, Speed, Subtitles & Filters"
                  className={`rounded-lg p-1.5 hover:bg-white/10 ${
                    settingsMenuOpen ? "text-[var(--vp-accent)]" : ""
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={player.togglePip}
                  disabled={!player.pipSupported}
                  aria-label="Picture-in-Picture (P)"
                  title={
                    player.pipSupported
                      ? "Picture-in-Picture (P)"
                      : "Picture-in-Picture is not supported in this browser"
                  }
                  className="hidden sm:inline-flex rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-35"
                >
                  <PictureInPicture2 className="h-4 w-4" />
                </button>

                {!player.isFullscreen && (
                  <button
                    type="button"
                    onClick={() => player.setIsTheaterMode((v) => !v)}
                    aria-label="Theater Mode"
                    title="Theater Mode"
                    className={`hidden md:inline-flex rounded-lg p-1.5 hover:bg-white/10 ${
                      player.isTheaterMode ? "text-[var(--vp-accent)]" : ""
                    }`}
                  >
                    <Columns2 className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={player.toggleFullscreen}
                  aria-label={
                    player.isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"
                  }
                  title="Fullscreen (F)"
                  className="rounded-lg p-1.5 hover:bg-white/10"
                >
                  {player.isFullscreen ? (
                    <Minimize className="h-4 w-4" />
                  ) : (
                    <Maximize className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Player Settings Menu */}
        <PlayerSettingsMenu
          open={settingsMenuOpen}
          onClose={() => setSettingsMenuOpen(false)}
        />

        {/* Slide-over Queue Drawer */}
        {queueDrawerOpen && (
          <div
            className="vp-clay-modal absolute right-0 top-0 bottom-0 z-40 flex w-72 flex-col border-l bg-[var(--vp-secondary)]/95 backdrop-blur"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--vp-border)] px-3.5 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--vp-text)]">
                Up Next Queue ({queue.length})
              </span>
              <button
                type="button"
                onClick={() => setQueueDrawerOpen(false)}
                aria-label="Close Queue"
                className="rounded p-1 text-[var(--vp-text-secondary)] hover:bg-[var(--vp-surface)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {queue.length === 0 ? (
                <p className="p-3 text-xs text-[var(--vp-text-secondary)]">
                  No queued videos yet. Open multiple videos or play a playlist.
                </p>
              ) : (
                queue.map((item, idx) => {
                  const active = idx === queueIndex;
                  return (
                    <button
                      key={`${item.id}-${idx}`}
                      type="button"
                      onClick={() => playVideoItem(item, { queue })}
                      className={`flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-[var(--vp-accent-muted)] text-[var(--vp-accent)] border border-[var(--vp-accent)]/40"
                          : "hover:bg-[var(--vp-surface)] text-[var(--vp-text)]"
                      }`}
                    >
                      <span className="w-4 font-mono text-[11px] opacity-65">
                        {idx + 1}
                      </span>
                      <span className="flex-1 truncate font-medium">
                        {item.name}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Below-Stage Metadata & Mobile Media Player Panel */}
      <div className="border-t border-[var(--vp-border)] bg-[var(--vp-secondary)] px-4 py-3">
        {player.currentVideo ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-sm font-semibold text-[var(--vp-text)] sm:text-base">
                {player.currentVideo.name}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--vp-text-secondary)]">
                <span>
                  Mode:{" "}
                  <strong className="capitalize text-[var(--vp-text)]">
                    {player.displaySettings.displayMode}
                  </strong>
                </span>
                <span>•</span>
                <span>
                  Speed:{" "}
                  <strong className="text-[var(--vp-text)]">
                    {player.playbackSpeed}x
                  </strong>
                </span>
                {player.currentVideo.compatibilityNote && (
                  <>
                    <span>•</span>
                    <span className="text-[var(--vp-accent)]">
                      {player.currentVideo.compatibilityNote}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  player.currentVideo && toggleFavorite(player.currentVideo)
                }
                className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    isCurrFavorite
                      ? "fill-[var(--vp-accent)] text-[var(--vp-accent)]"
                      : ""
                  }`}
                />
                {isCurrFavorite ? "Favorited" : "Favorite"}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPlaylistPickerOpen((v) => !v)}
                  className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
                >
                  <ListMusic className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                  Add to Playlist
                </button>
                {playlistPickerOpen && (
                  <div className="vp-clay-modal absolute right-0 bottom-10 z-30 w-56 rounded-2xl border bg-[var(--vp-secondary)] p-2">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase text-[var(--vp-text-secondary)]">
                      Select Playlist
                    </p>
                    {playlists.length === 0 ? (
                      <Link
                        href="/playlists"
                        className="block rounded-md px-2 py-1.5 text-xs text-[var(--vp-accent)] hover:bg-[var(--vp-surface)]"
                      >
                        Create a playlist first →
                      </Link>
                    ) : (
                      playlists.map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={async () => {
                            if (player.currentVideo) {
                              await addVideosToPlaylist(pl.id, [
                                player.currentVideo,
                              ]);
                            }
                            setPlaylistPickerOpen(false);
                          }}
                          className="block w-full truncate rounded-md px-2 py-1.5 text-left text-xs text-[var(--vp-text)] hover:bg-[var(--vp-surface)]"
                        >
                          {pl.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSettingsMenuOpen((v) => !v)}
                className="vp-clay-btn-secondary inline-flex items-center gap-1.5 rounded-xl border bg-[var(--vp-surface)] px-3 py-1.5 text-xs font-medium text-[var(--vp-text)] hover:bg-[var(--vp-surface-hover)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--vp-accent)]" />
                Adjustments
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-[var(--vp-text-secondary)]">
            <span>Ready to play local video files directly on your device.</span>
            <button
              type="button"
              onClick={() => {
                markWelcomed();
                openVideosAndPlay(true);
              }}
              className="font-medium text-[var(--vp-accent)] hover:underline"
            >
              Open Video →
            </button>
          </div>
        )}
      </div>

      {/* Dedicated Mobile Quick Tiles (matching mobile media player layout) */}
      <div className="p-4 space-y-4 md:hidden">
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => openVideosAndPlay(true)}
            className="vp-clay-btn-primary flex flex-col items-center justify-center gap-2 rounded-2xl bg-[var(--vp-accent)] p-4 text-[#17191D] font-semibold"
          >
            <FolderOpen className="h-6 w-6" />
            <span className="text-sm">Open</span>
          </button>

          <Link
            href="/files"
            className="vp-clay-card flex flex-col items-center justify-center gap-2 rounded-2xl border bg-[var(--vp-secondary)] p-4 text-[var(--vp-text)] font-semibold active:translate-y-[1px]"
          >
            <FolderOpen className="h-6 w-6 text-[var(--vp-accent)]" />
            <span className="text-sm">This PC</span>
          </Link>

          <Link
            href="/playlists"
            className="vp-clay-card flex flex-col items-center justify-center gap-2 rounded-2xl border bg-[var(--vp-secondary)] p-4 text-[var(--vp-text)] font-semibold active:translate-y-[1px]"
          >
            <ListMusic className="h-6 w-6 text-[var(--vp-accent)]" />
            <span className="text-sm">Playlist</span>
          </Link>

          <Link
            href="/settings"
            className="vp-clay-card flex flex-col items-center justify-center gap-2 rounded-2xl border bg-[var(--vp-secondary)] p-4 text-[var(--vp-text)] font-semibold active:translate-y-[1px]"
          >
            <Settings className="h-6 w-6 text-[var(--vp-accent)]" />
            <span className="text-sm">Settings</span>
          </Link>
        </div>

        {recent.length > 0 && !player.currentVideo && (
          <div className="vp-clay-card rounded-2xl border bg-[var(--vp-secondary)] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--vp-text-secondary)]">
                Continue Watching
              </span>
              <Link
                href="/recent"
                className="text-xs font-medium text-[var(--vp-accent)]"
              >
                View all
              </Link>
            </div>
            <div className="space-y-2">
              {recent.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    playReference(item, { startPosition: item.lastPosition })
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-lg bg-[var(--vp-surface)] p-2.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[var(--vp-text)]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[var(--vp-text-secondary)]">
                      {formatDuration(item.lastPosition)} /{" "}
                      {formatDuration(item.duration)}
                    </p>
                  </div>
                  <Play className="h-4 w-4 shrink-0 text-[var(--vp-accent)]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
