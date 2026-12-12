import {
  AspectRatioOption,
  DisplayMode,
  SubtitlePosition,
} from "./video";

export type AppTheme = "dark" | "midnight" | "light";
export type AppLanguage = "en" | "es" | "fr" | "de";
export type ExplorerViewMode = "grid" | "list";
export type ExplorerSortField = "name" | "date" | "size";
export type ExplorerSortDirection = "asc" | "desc";
export type ResumeBehavior = "ask" | "always" | "never";

export interface AppSettings {
  general: {
    theme: AppTheme;
    language: AppLanguage;
    rememberLastPage: boolean;
    savePlaybackHistory: boolean;
  };
  player: {
    defaultAspectRatio: AspectRatioOption;
    defaultDisplayMode: DisplayMode;
    defaultPlaybackSpeed: number;
    autoHideControls: boolean;
    autoHideDelaySeconds: number;
    resumeBehavior: ResumeBehavior;
  };
  audio: {
    defaultVolume: number;
    startMuted: boolean;
    audioDelayMs: number; // 0..2000ms via Web Audio DelayNode
  };
  subtitles: {
    defaultFontSize: number;
    defaultColor: string;
    defaultBackgroundColor: string;
    defaultBackgroundOpacity: number;
    defaultPosition: SubtitlePosition;
    defaultDelaySeconds: number;
  };
  files: {
    defaultView: ExplorerViewMode;
    defaultSortField: ExplorerSortField;
    defaultSortDirection: ExplorerSortDirection;
  };
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  general: {
    theme: "dark",
    language: "en",
    rememberLastPage: false,
    savePlaybackHistory: true,
  },
  player: {
    defaultAspectRatio: "auto",
    defaultDisplayMode: "fit",
    defaultPlaybackSpeed: 1,
    autoHideControls: true,
    autoHideDelaySeconds: 3,
    resumeBehavior: "ask",
  },
  audio: {
    defaultVolume: 0.85,
    startMuted: false,
    audioDelayMs: 0,
  },
  subtitles: {
    defaultFontSize: 20,
    defaultColor: "#F5F5F5",
    defaultBackgroundColor: "#000000",
    defaultBackgroundOpacity: 0.72,
    defaultPosition: "bottom",
    defaultDelaySeconds: 0,
  },
  files: {
    defaultView: "grid",
    defaultSortField: "name",
    defaultSortDirection: "asc",
  },
};
