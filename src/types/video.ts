export type DisplayMode = "auto" | "fit" | "fill" | "stretch" | "zoom" | "center";

export type AspectRatioOption =
  | "auto"
  | "1:1"
  | "4:3"
  | "16:9"
  | "16:10"
  | "21:9"
  | "custom";

export type RotationDegrees = 0 | 90 | 180 | 270;

export interface VideoDisplaySettings {
  displayMode: DisplayMode;
  aspectRatio: AspectRatioOption;
  customAspectWidth: number;
  customAspectHeight: number;
  rotation: RotationDegrees;
  flipHorizontal: boolean;
  flipVertical: boolean;
}

export interface VideoAdjustments {
  brightness: number; // 50..150, default 100
  contrast: number; // 50..150, default 100
  saturation: number; // 0..200, default 100
  grayscale: number; // 0..100, default 0
  hue: number; // -180..180, default 0
}

export type SubtitlePosition = "bottom" | "middle" | "top";

export interface SubtitleCue {
  id: number;
  startTime: number;
  endTime: number;
  text: string;
}

export interface SubtitleTrackItem {
  id: string;
  label: string;
  language: string;
  format: "vtt" | "srt";
  rawContent: string;
  vttContent: string;
  vttUrl: string;
  cues: SubtitleCue[];
}

export interface SubtitleStyleSettings {
  enabled: boolean;
  fontSize: number; // px, e.g. 14..36
  color: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0..1
  position: SubtitlePosition;
  delaySeconds: number; // -10..10 in 0.25s steps
}

export type FolderHint = "videos" | "downloads" | "desktop" | "documents" | "custom";

export type PermissionStatusState = "granted" | "prompt" | "denied" | "unsupported";

export interface SavedFolderRoot {
  id: string;
  name: string;
  hint: FolderHint;
  addedAt: number;
  permission: PermissionStatusState;
  handle?: FileSystemDirectoryHandle;
}

export type CompatibilityStatus = "likely-supported" | "partial-support" | "unsupported";

export interface VideoItem {
  id: string;
  name: string;
  extension: string;
  size: number;
  lastModified: number;
  mimeType: string;
  duration?: number;
  width?: number;
  height?: number;
  thumbnailDataUrl?: string;
  sourceType: "fs-handle" | "session-file" | "folder-fallback";
  folderId?: string;
  relativePath?: string;
  handle?: FileSystemFileHandle;
  file?: File;
  compatibility: CompatibilityStatus;
  compatibilityNote?: string;
}

export interface ExplorerDirectoryEntry {
  kind: "directory";
  id: string;
  name: string;
  folderId: string;
  relativePath: string;
  handle: FileSystemDirectoryHandle;
}

export interface RecentVideoEntry {
  id: string;
  videoId: string;
  name: string;
  extension: string;
  size: number;
  duration: number;
  lastPosition: number;
  lastPlayedAt: number;
  folderId?: string;
  relativePath?: string;
  thumbnailDataUrl?: string;
  hasHandle: boolean;
}

export interface FavoriteVideoEntry {
  id: string;
  videoId: string;
  name: string;
  extension: string;
  size: number;
  duration?: number;
  addedAt: number;
  folderId?: string;
  relativePath?: string;
  thumbnailDataUrl?: string;
  hasHandle: boolean;
}

export interface AudioTrackInfo {
  id: string;
  label: string;
  language: string;
  kind: string;
  enabled: boolean;
}
