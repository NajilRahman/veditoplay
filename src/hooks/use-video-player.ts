"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createSubtitleTrackFromFile,
  getActiveSubtitleCues,
  rebuildSubtitleTrackWithDelay,
} from "@/lib/subtitle-utils";
import { savePlayerRuntimePrefs, loadSavedPlayerRuntimePrefs } from "@/lib/storage";
import { AppSettings } from "@/types/settings";
import {
  AudioTrackInfo,
  SubtitleStyleSettings,
  SubtitleTrackItem,
  VideoAdjustments,
  VideoDisplaySettings,
  VideoItem,
} from "@/types/video";

export const DEFAULT_DISPLAY_SETTINGS: VideoDisplaySettings = {
  displayMode: "fit",
  aspectRatio: "auto",
  customAspectWidth: 16,
  customAspectHeight: 9,
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
};

export const DEFAULT_ADJUSTMENTS: VideoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: 0,
  hue: 0,
};

export function useVideoPlayer(
  settings: AppSettings,
  onSaveProgress: (video: VideoItem, currentTime: number, duration: number) => void
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioDelayNodeRef = useRef<DelayNode | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const [currentVideo, setCurrentVideo] = useState<VideoItem | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [volume, setVolumeState] = useState(settings.audio.defaultVolume);
  const [muted, setMutedState] = useState(settings.audio.startMuted);
  const [playbackSpeed, setPlaybackSpeedState] = useState(
    settings.player.defaultPlaybackSpeed
  );
  const [audioDelayMs, setAudioDelayMsState] = useState(
    settings.audio.audioDelayMs
  );
  const [audioTracks, setAudioTracks] = useState<AudioTrackInfo[]>([]);
  const [audioTrackSupported, setAudioTrackSupported] = useState(false);
  const [audioDelaySupported, setAudioDelaySupported] = useState(true);
  const [pipSupported, setPipSupported] = useState(false);
  const [isPip, setIsPip] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [resumePrompt, setResumePrompt] = useState<{
    position: number;
    videoId: string;
  } | null>(null);

  const [displaySettings, setDisplaySettings] = useState<VideoDisplaySettings>(
    DEFAULT_DISPLAY_SETTINGS
  );
  const displayHydratedRef = useRef(false);

  const [adjustments, setAdjustments] = useState<VideoAdjustments>(
    DEFAULT_ADJUSTMENTS
  );

  const [subtitleTracks, setSubtitleTracks] = useState<SubtitleTrackItem[]>([]);
  const [activeSubtitleId, setActiveSubtitleId] = useState<string | null>(null);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyleSettings>({
    enabled: true,
    fontSize: settings.subtitles.defaultFontSize,
    color: settings.subtitles.defaultColor,
    backgroundColor: settings.subtitles.defaultBackgroundColor,
    backgroundOpacity: settings.subtitles.defaultBackgroundOpacity,
    position: settings.subtitles.defaultPosition,
    delaySeconds: settings.subtitles.defaultDelaySeconds,
  });

  const lastSavedTickRef = useRef<number>(0);

  useEffect(() => {
    const saved = loadSavedPlayerRuntimePrefs<VideoDisplaySettings>({
      ...DEFAULT_DISPLAY_SETTINGS,
      displayMode: settings.player.defaultDisplayMode,
      aspectRatio: settings.player.defaultAspectRatio,
    });
    setDisplaySettings(saved);
    displayHydratedRef.current = true;
  }, [settings.player.defaultAspectRatio, settings.player.defaultDisplayMode]);

  // Sync defaults when user updates runtime prefs
  useEffect(() => {
    if (!displayHydratedRef.current) return;
    savePlayerRuntimePrefs(displaySettings);
  }, [displaySettings]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      setPipSupported(
        "pictureInPictureEnabled" in document &&
          Boolean(document.pictureInPictureEnabled)
      );
    }
    if (typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      setAudioDelaySupported(Boolean(AudioCtx));
    }
  }, []);

  // Fullscreen & PiP listeners
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const onEnterPip = () => setIsPip(true);
    const onLeavePip = () => setIsPip(false);
    videoEl.addEventListener("enterpictureinpicture", onEnterPip);
    videoEl.addEventListener("leavepictureinpicture", onLeavePip);
    return () => {
      videoEl.removeEventListener("enterpictureinpicture", onEnterPip);
      videoEl.removeEventListener("leavepictureinpicture", onLeavePip);
    };
  }, [videoSrc]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      setSubtitleTracks((prev) => {
        prev.forEach((t) => {
          if (t.vttUrl) URL.revokeObjectURL(t.vttUrl);
        });
        return prev;
      });
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const ensureAudioDelayGraph = useCallback((delayMs: number) => {
    const videoEl = videoRef.current;
    if (!videoEl || typeof window === "undefined") return;

    if (delayMs === 0 && !audioCtxRef.current) {
      return;
    }

    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) {
          setAudioDelaySupported(false);
          return;
        }
        const ctx = new AudioCtx();
        const source = ctx.createMediaElementSource(videoEl);
        const delayNode = ctx.createDelay(3.0);
        source.connect(delayNode);
        delayNode.connect(ctx.destination);
        audioCtxRef.current = ctx;
        audioSourceRef.current = source;
        audioDelayNodeRef.current = delayNode;
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      if (audioDelayNodeRef.current) {
        audioDelayNodeRef.current.delayTime.value = Math.max(
          0,
          Math.min(2, delayMs / 1000)
        );
      }
    } catch {
      setAudioDelaySupported(false);
    }
  }, []);

  const setAudioDelayMs = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, Math.min(2000, ms));
      setAudioDelayMsState(clamped);
      ensureAudioDelayGraph(clamped);
    },
    [ensureAudioDelayGraph]
  );

  const loadVideoFile = useCallback(
    (
      item: VideoItem,
      file: File,
      options?: { startPosition?: number; autoPlay?: boolean; askResumeFrom?: number }
    ) => {
      // Save previous progress before switching
      if (currentVideo && videoRef.current && duration > 0) {
        onSaveProgress(currentVideo, videoRef.current.currentTime, duration);
      }

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      const nextUrl = URL.createObjectURL(file);
      objectUrlRef.current = nextUrl;

      setPlaybackError(null);
      setIsBuffering(true);
      setCurrentTime(options?.startPosition ?? 0);
      setDuration(item.duration ?? 0);
      setCurrentVideo({ ...item, file });
      setVideoSrc(nextUrl);
      setAudioTracks([]);

      if (
        options?.askResumeFrom !== undefined &&
        options.askResumeFrom > 5 &&
        !options.startPosition
      ) {
        setResumePrompt({
          position: options.askResumeFrom,
          videoId: item.id,
        });
      } else {
        setResumePrompt(null);
      }

      // Apply pending start position / autoplay once metadata loads via ref flag
      pendingStartRef.current = {
        position: options?.startPosition ?? null,
        autoPlay: options?.autoPlay ?? true,
      };
    },
    [currentVideo, duration, onSaveProgress]
  );

  const pendingStartRef = useRef<{
    position: number | null;
    autoPlay: boolean;
  }>({ position: null, autoPlay: false });

  const togglePlay = useCallback(async () => {
    const videoEl = videoRef.current;
    if (!videoEl || !videoSrc) return;
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    if (videoEl.paused) {
      try {
        await videoEl.play();
      } catch {
        setPlaybackError(
          "Playback could not start automatically. Click Play again or verify browser codec support for this file."
        );
      }
    } else {
      videoEl.pause();
    }
  }, [videoSrc]);

  const seekTo = useCallback((seconds: number) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const max = Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
    const clamped = Math.max(0, Math.min(max || seconds, seconds));
    videoEl.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      seekTo(videoEl.currentTime + deltaSeconds);
    },
    [seekTo]
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (clamped > 0) setMutedState(false);
    if (videoRef.current) {
      videoRef.current.volume = clamped;
      if (clamped > 0) videoRef.current.muted = false;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  }, []);

  const setPlaybackSpeed = useCallback((rate: number) => {
    const clamped = Math.max(0.25, Math.min(4, rate));
    setPlaybackSpeedState(clamped);
    if (videoRef.current) {
      videoRef.current.playbackRate = clamped;
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const container = stageRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      // Fallback for iOS Safari native video fullscreen
      const vid = videoRef.current as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void;
      };
      if (vid?.webkitEnterFullscreen) {
        vid.webkitEnterFullscreen();
      }
    }
  }, []);

  const togglePip = useCallback(async () => {
    const videoEl = videoRef.current;
    if (!videoEl || !pipSupported) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPip(false);
      } else {
        await videoEl.requestPictureInPicture();
        setIsPip(true);
      }
    } catch {
      // Ignore if browser rejects PiP without video frame
    }
  }, [pipSupported]);

  const loadSubtitleFile = useCallback(
    async (file: File) => {
      const track = await createSubtitleTrackFromFile(
        file,
        subtitleStyle.delaySeconds
      );
      setSubtitleTracks((prev) => [...prev, track]);
      setActiveSubtitleId(track.id);
      setSubtitleStyle((prev) => ({ ...prev, enabled: true }));
      return track;
    },
    [subtitleStyle.delaySeconds]
  );

  const removeSubtitleTrack = useCallback((id: string) => {
    setSubtitleTracks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target?.vttUrl) URL.revokeObjectURL(target.vttUrl);
      return prev.filter((t) => t.id !== id);
    });
    setActiveSubtitleId((prev) => (prev === id ? null : prev));
  }, []);

  const updateSubtitleDelay = useCallback((delaySeconds: number) => {
    const rounded = Math.round(delaySeconds * 4) / 4;
    setSubtitleStyle((prev) => ({ ...prev, delaySeconds: rounded }));
    setSubtitleTracks((prev) =>
      prev.map((track) => rebuildSubtitleTrackWithDelay(track, rounded))
    );
  }, []);

  const selectAudioTrack = useCallback((trackId: string) => {
    const videoEl = videoRef.current;
    if (!videoEl?.audioTracks) return;
    const list = videoEl.audioTracks;
    const updated: AudioTrackInfo[] = [];
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      t.enabled = t.id === trackId || String(i) === trackId;
      updated.push({
        id: t.id || String(i),
        label: t.label || `Track ${i + 1}`,
        language: t.language || "und",
        kind: t.kind || "main",
        enabled: t.enabled,
      });
    }
    setAudioTracks(updated);
  }, []);

  const syncAudioTracksFromElement = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.audioTracks && videoEl.audioTracks.length > 0) {
      setAudioTrackSupported(true);
      const tracks: AudioTrackInfo[] = [];
      for (let i = 0; i < videoEl.audioTracks.length; i++) {
        const t = videoEl.audioTracks[i];
        tracks.push({
          id: t.id || String(i),
          label: t.label || `Audio Track ${i + 1}`,
          language: t.language || "und",
          kind: t.kind || "main",
          enabled: t.enabled,
        });
      }
      setAudioTracks(tracks);
    } else {
      setAudioTrackSupported(Boolean(videoEl.audioTracks));
      setAudioTracks([]);
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    setIsBuffering(false);
    setPlaybackError(null);
    const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
    setDuration(dur);
    setNaturalSize({
      width: videoEl.videoWidth,
      height: videoEl.videoHeight,
    });
    videoEl.volume = volume;
    videoEl.muted = muted;
    videoEl.playbackRate = playbackSpeed;
    syncAudioTracksFromElement();

    if (pendingStartRef.current.position !== null) {
      const target = Math.min(
        dur > 0 ? dur : pendingStartRef.current.position,
        pendingStartRef.current.position
      );
      videoEl.currentTime = target;
      setCurrentTime(target);
      pendingStartRef.current.position = null;
    }

    if (pendingStartRef.current.autoPlay) {
      pendingStartRef.current.autoPlay = false;
      videoEl.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [muted, playbackSpeed, syncAudioTracksFromElement, volume]);

  const handleTimeUpdate = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const t = videoEl.currentTime;
    setCurrentTime(t);
    const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : duration;

    const now = Date.now();
    if (currentVideo && dur > 0 && now - lastSavedTickRef.current > 2000) {
      lastSavedTickRef.current = now;
      onSaveProgress(currentVideo, t, dur);
    }
  }, [currentVideo, duration, onSaveProgress]);

  const handleVideoError = useCallback(() => {
    const videoEl = videoRef.current;
    setIsBuffering(false);
    setIsPlaying(false);
    const code = videoEl?.error?.code;
    const ext = currentVideo?.extension ?? "";
    if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
      setPlaybackError(
        `This browser cannot decode ${
          ext || "this media file"
        }. Common web-compatible formats include MP4 (H.264/AAC), WebM (VP9/Opus), and OGV. MKV, AVI, WMV, or HEVC tracks may not be supported natively by your browser.`
      );
    } else if (code === MediaError.MEDIA_ERR_DECODE) {
      setPlaybackError(
        "The video file appears corrupted or uses an unsupported audio/video codec inside the container."
      );
    } else {
      setPlaybackError(
        "Unable to play this video file directly in the browser."
      );
    }
  }, [currentVideo?.extension]);

  const activeSubtitleTrack = useMemo(
    () => subtitleTracks.find((t) => t.id === activeSubtitleId) ?? null,
    [activeSubtitleId, subtitleTracks]
  );

  const activeCues = useMemo(() => {
    if (!subtitleStyle.enabled || !activeSubtitleTrack) return [];
    return getActiveSubtitleCues(
      activeSubtitleTrack.cues,
      currentTime,
      subtitleStyle.delaySeconds
    );
  }, [
    activeSubtitleTrack,
    currentTime,
    subtitleStyle.delaySeconds,
    subtitleStyle.enabled,
  ]);

  const resetAdjustments = useCallback(() => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
  }, []);

  const resetDisplaySettings = useCallback(() => {
    setDisplaySettings({
      ...DEFAULT_DISPLAY_SETTINGS,
      displayMode: settings.player.defaultDisplayMode,
      aspectRatio: settings.player.defaultAspectRatio,
    });
  }, [settings.player.defaultAspectRatio, settings.player.defaultDisplayMode]);

  const clearCurrentVideo = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute("src");
      videoRef.current.load();
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setVideoSrc(null);
    setCurrentVideo(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackError(null);
  }, []);

  return {
    videoRef,
    stageRef,
    currentVideo,
    videoSrc,
    isPlaying,
    setIsPlaying,
    isBuffering,
    setIsBuffering,
    currentTime,
    duration,
    naturalSize,
    volume,
    setVolume,
    muted,
    toggleMute,
    playbackSpeed,
    setPlaybackSpeed,
    audioDelayMs,
    setAudioDelayMs,
    audioDelaySupported,
    audioTracks,
    audioTrackSupported,
    selectAudioTrack,
    pipSupported,
    isPip,
    setIsPip,
    togglePip,
    isFullscreen,
    toggleFullscreen,
    isTheaterMode,
    setIsTheaterMode,
    playbackError,
    resumePrompt,
    setResumePrompt,
    displaySettings,
    setDisplaySettings,
    resetDisplaySettings,
    adjustments,
    setAdjustments,
    resetAdjustments,
    subtitleTracks,
    activeSubtitleId,
    setActiveSubtitleId,
    activeSubtitleTrack,
    subtitleStyle,
    setSubtitleStyle,
    updateSubtitleDelay,
    activeCues,
    loadSubtitleFile,
    removeSubtitleTrack,
    loadVideoFile,
    clearCurrentVideo,
    togglePlay,
    seekTo,
    seekBy,
    handleLoadedMetadata,
    handleTimeUpdate,
    handleVideoError,
  };
}
