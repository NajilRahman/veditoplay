import {
  CompatibilityStatus,
  ExplorerDirectoryEntry,
  FolderHint,
  PermissionStatusState,
  VideoItem,
} from "@/types/video";

export const SUPPORTED_VIDEO_EXTENSIONS = [
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v",
  ".mkv",
  ".avi",
  ".wmv",
  ".3gp",
  ".mpeg",
  ".mpg",
  ".ts",
  ".m2ts",
  ".flv",
] as const;

export const VIDEO_ACCEPT_ATTRIBUTE =
  "video/*," + SUPPORTED_VIDEO_EXTENSIONS.join(",");

export const SUBTITLE_ACCEPT_ATTRIBUTE = ".vtt,.srt,text/vtt,application/x-subrip";

const EXTENSION_MIME_MAP: Record<string, string[]> = {
  ".mp4": ['video/mp4; codecs="avc1.42E01E, mp4a.40.2"', "video/mp4"],
  ".m4v": ["video/mp4", "video/x-m4v"],
  ".webm": ['video/webm; codecs="vp9, opus"', "video/webm"],
  ".ogg": ["video/ogg"],
  ".ogv": ["video/ogg"],
  ".mov": ["video/quicktime", "video/mp4"],
  ".mkv": ["video/x-matroska", "video/webm"],
  ".3gp": ["video/3gpp"],
  ".avi": ["video/x-msvideo", "video/avi"],
  ".wmv": ["video/x-ms-wmv"],
  ".mpeg": ["video/mpeg"],
  ".mpg": ["video/mpeg"],
  ".ts": ["video/mp2t"],
  ".m2ts": ["video/mp2t"],
  ".flv": ["video/x-flv"],
};

export function supportsDirectoryPicker(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.showDirectoryPicker === "function"
  );
}

export function supportsOpenFilePicker(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.showOpenFilePicker === "function"
  );
}

export function supportsWebkitDirectory(): boolean {
  if (typeof document === "undefined") return false;
  const input = document.createElement("input");
  return "webkitdirectory" in input;
}

export function getFileExtension(name: string): string {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return "";
  return name.slice(idx).toLowerCase();
}

export function isSupportedVideoFilename(name: string): boolean {
  const ext = getFileExtension(name);
  return (SUPPORTED_VIDEO_EXTENSIONS as readonly string[]).includes(ext);
}

let testVideoEl: HTMLVideoElement | null = null;

function getTestVideoElement(): HTMLVideoElement | null {
  if (typeof document === "undefined") return null;
  if (!testVideoEl) {
    testVideoEl = document.createElement("video");
  }
  return testVideoEl;
}

export function assessVideoCompatibility(
  extension: string,
  mimeType: string
): { status: CompatibilityStatus; note?: string } {
  const ext = extension.toLowerCase();
  const video = getTestVideoElement();
  if (!video) {
    return { status: "likely-supported" };
  }

  const candidates = [
    ...(mimeType ? [mimeType] : []),
    ...(EXTENSION_MIME_MAP[ext] ?? []),
  ];

  let bestSupport = "";
  for (const candidate of candidates) {
    const res = video.canPlayType(candidate);
    if (res === "probably") {
      bestSupport = "probably";
      break;
    }
    if (res === "maybe" && bestSupport === "") {
      bestSupport = "maybe";
    }
  }

  if (bestSupport === "probably") {
    return { status: "likely-supported" };
  }

  if (ext === ".mkv" || ext === ".mov" || ext === ".3gp") {
    return {
      status: bestSupport === "maybe" ? "likely-supported" : "partial-support",
      note: `Browser support for ${ext} depends on internal video/audio codecs (H.264/VP9/AAC play natively; HEVC or AC-3 may not).`,
    };
  }

  if (bestSupport === "maybe") {
    return { status: "likely-supported" };
  }

  return {
    status: "partial-support",
    note: `Your browser reports limited native support for ${ext || "this format"}. Attempting direct playback when opened.`,
  };
}

export async function queryHandlePermission(
  handle: FileSystemHandle,
  mode: "read" | "readwrite" = "read"
): Promise<PermissionStatusState> {
  try {
    if (typeof handle.queryPermission !== "function") return "granted";
    const state = await handle.queryPermission({ mode });
    return state;
  } catch {
    return "prompt";
  }
}

export async function requestHandlePermission(
  handle: FileSystemHandle,
  mode: "read" | "readwrite" = "read"
): Promise<PermissionStatusState> {
  try {
    if (typeof handle.requestPermission !== "function") return "granted";
    const state = await handle.requestPermission({ mode });
    return state;
  } catch {
    return "denied";
  }
}

export async function pickDirectoryWithSystemApi(
  hint: FolderHint = "videos"
): Promise<
  | { status: "granted"; handle: FileSystemDirectoryHandle }
  | { status: "cancelled" }
  | { status: "denied"; error: string }
  | { status: "unsupported" }
> {
  if (!supportsDirectoryPicker()) {
    return { status: "unsupported" };
  }
  try {
    const startIn = hint === "custom" ? undefined : hint;
    const handle = await window.showDirectoryPicker!({
      mode: "read",
      startIn,
    });
    const perm = await queryHandlePermission(handle, "read");
    if (perm === "granted") {
      return { status: "granted", handle };
    }
    const req = await requestHandlePermission(handle, "read");
    if (req === "granted") {
      return { status: "granted", handle };
    }
    return {
      status: "denied",
      error: "Folder permission was not granted by the browser.",
    };
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === "AbortError") return { status: "cancelled" };
      if (err.name === "NotAllowedError" || err.name === "SecurityError") {
        return {
          status: "denied",
          error: "Permission to access this folder was denied.",
        };
      }
    }
    return {
      status: "denied",
      error:
        err instanceof Error ? err.message : "Could not open folder picker.",
    };
  }
}

export async function pickVideoFilesWithSystemApi(multiple = true): Promise<
  | { status: "granted"; handles: FileSystemFileHandle[] }
  | { status: "cancelled" }
  | { status: "denied"; error: string }
  | { status: "unsupported" }
> {
  if (!supportsOpenFilePicker()) {
    return { status: "unsupported" };
  }
  try {
    const handles = await window.showOpenFilePicker!({
      multiple,
      excludeAcceptAllOption: false,
      types: [
        {
          description: "Video Files",
          accept: {
            "video/*": [...SUPPORTED_VIDEO_EXTENSIONS],
          },
        },
      ],
    });
    return { status: "granted", handles };
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === "AbortError") return { status: "cancelled" };
      if (err.name === "NotAllowedError" || err.name === "SecurityError") {
        return {
          status: "denied",
          error: "Permission to open video files was denied.",
        };
      }
    }
    return {
      status: "denied",
      error: err instanceof Error ? err.message : "Could not open file picker.",
    };
  }
}

export function buildStableVideoId(
  name: string,
  size: number,
  lastModified: number,
  folderId?: string,
  relativePath?: string
): string {
  if (folderId && relativePath) {
    return `fs:${folderId}:${relativePath}`;
  }
  return `file:${name}:${size}:${lastModified}`;
}

export function createVideoItemFromFile(
  file: File,
  sourceType: VideoItem["sourceType"],
  options?: {
    id?: string;
    folderId?: string;
    relativePath?: string;
    handle?: FileSystemFileHandle;
  }
): VideoItem {
  const extension = getFileExtension(file.name);
  const compat = assessVideoCompatibility(extension, file.type);
  const rel = options?.relativePath ?? file.name;
  const id =
    options?.id ??
    buildStableVideoId(
      file.name,
      file.size,
      file.lastModified,
      options?.folderId,
      rel
    );

  return {
    id,
    name: file.name,
    extension,
    size: file.size,
    lastModified: file.lastModified,
    mimeType: file.type,
    sourceType,
    folderId: options?.folderId,
    relativePath: rel,
    handle: options?.handle,
    file,
    compatibility: compat.status,
    compatibilityNote: compat.note,
  };
}

export async function readDirectoryLevel(
  dirHandle: FileSystemDirectoryHandle,
  folderId: string,
  basePath = ""
): Promise<{
  directories: ExplorerDirectoryEntry[];
  videos: VideoItem[];
}> {
  const directories: ExplorerDirectoryEntry[] = [];
  const videos: VideoItem[] = [];

  for await (const [entryName, handle] of dirHandle.entries()) {
    const relPath = basePath ? `${basePath}/${entryName}` : entryName;
    if (handle.kind === "directory") {
      directories.push({
        kind: "directory",
        id: `dir:${folderId}:${relPath}`,
        name: entryName,
        folderId,
        relativePath: relPath,
        handle: handle as FileSystemDirectoryHandle,
      });
    } else if (handle.kind === "file" && isSupportedVideoFilename(entryName)) {
      const fileHandle = handle as FileSystemFileHandle;
      try {
        const file = await fileHandle.getFile();
        videos.push(
          createVideoItemFromFile(file, "fs-handle", {
            folderId,
            relativePath: relPath,
            handle: fileHandle,
          })
        );
      } catch {
        const ext = getFileExtension(entryName);
        const compat = assessVideoCompatibility(ext, "");
        videos.push({
          id: `fs:${folderId}:${relPath}`,
          name: entryName,
          extension: ext,
          size: 0,
          lastModified: 0,
          mimeType: "",
          sourceType: "fs-handle",
          folderId,
          relativePath: relPath,
          handle: fileHandle,
          compatibility: compat.status,
          compatibilityNote: compat.note,
        });
      }
    }
  }

  directories.sort((a, b) => a.name.localeCompare(b.name));
  return { directories, videos };
}

export async function resolveFileHandleInFolder(
  rootHandle: FileSystemDirectoryHandle,
  relativePath: string
): Promise<FileSystemFileHandle | null> {
  const parts = relativePath.split("/").filter(Boolean);
  if (parts.length === 0) return null;
  let currentDir = rootHandle;
  try {
    for (let i = 0; i < parts.length - 1; i++) {
      currentDir = await currentDir.getDirectoryHandle(parts[i]);
    }
    return await currentDir.getFileHandle(parts[parts.length - 1]);
  } catch {
    return null;
  }
}

export async function searchDirectoryVideos(
  rootHandle: FileSystemDirectoryHandle,
  folderId: string,
  query: string,
  signal?: AbortSignal,
  maxDepth = 5,
  maxVisited = 2000
): Promise<VideoItem[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: VideoItem[] = [];
  const queue: Array<{
    handle: FileSystemDirectoryHandle;
    path: string;
    depth: number;
  }> = [{ handle: rootHandle, path: "", depth: 0 }];
  let visited = 0;

  while (queue.length > 0 && visited < maxVisited) {
    if (signal?.aborted) break;
    const next = queue.shift()!;
    try {
      for await (const [entryName, handle] of next.handle.entries()) {
        if (signal?.aborted) break;
        visited++;
        if (visited >= maxVisited) break;
        const relPath = next.path ? `${next.path}/${entryName}` : entryName;
        if (handle.kind === "directory" && next.depth < maxDepth) {
          queue.push({
            handle: handle as FileSystemDirectoryHandle,
            path: relPath,
            depth: next.depth + 1,
          });
        } else if (
          handle.kind === "file" &&
          isSupportedVideoFilename(entryName) &&
          entryName.toLowerCase().includes(q)
        ) {
          const fileHandle = handle as FileSystemFileHandle;
          try {
            const file = await fileHandle.getFile();
            results.push(
              createVideoItemFromFile(file, "fs-handle", {
                folderId,
                relativePath: relPath,
                handle: fileHandle,
              })
            );
          } catch {
            // Skip unreadable entry
          }
        }
      }
    } catch {
      // Skip unreadable directory
    }
  }
  return results;
}

export async function extractVideoMetadataAndThumbnail(
  file: File,
  timeoutMs = 4500
): Promise<{
  duration?: number;
  width?: number;
  height?: number;
  thumbnailDataUrl?: string;
  playable: boolean;
}> {
  if (typeof document === "undefined") {
    return { playable: true };
  }

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "metadata";

  return new Promise((resolve) => {
    let settled = false;
    const cleanup = () => {
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const finish = (result: {
      duration?: number;
      width?: number;
      height?: number;
      thumbnailDataUrl?: string;
      playable: boolean;
    }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({
        duration: Number.isFinite(video.duration) ? video.duration : undefined,
        width: video.videoWidth || undefined,
        height: video.videoHeight || undefined,
        playable: video.videoWidth > 0 || Number.isFinite(video.duration),
      });
    }, timeoutMs);

    video.onerror = () => {
      finish({ playable: false });
    };

    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration)
        ? video.duration
        : undefined;
      const width = video.videoWidth || undefined;
      const height = video.videoHeight || undefined;

      if (!width || !height) {
        finish({ duration, width, height, playable: false });
        return;
      }

      const seekTarget =
        duration && duration > 1.5 ? Math.min(2, duration * 0.1) : 0.1;
      try {
        video.currentTime = seekTarget;
      } catch {
        finish({ duration, width, height, playable: true });
      }
    };

    video.onseeked = () => {
      const duration = Number.isFinite(video.duration)
        ? video.duration
        : undefined;
      const width = video.videoWidth || undefined;
      const height = video.videoHeight || undefined;
      let thumbnailDataUrl: string | undefined;

      try {
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          const targetW = 320;
          const targetH = Math.max(
            1,
            Math.round((video.videoHeight / video.videoWidth) * targetW)
          );
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(video, 0, 0, targetW, targetH);
            thumbnailDataUrl = canvas.toDataURL("image/jpeg", 0.72);
          }
        }
      } catch {
        thumbnailDataUrl = undefined;
      }

      finish({
        duration,
        width,
        height,
        thumbnailDataUrl,
        playable: true,
      });
    };

    video.src = objectUrl;
  });
}

export async function collectDroppedVideos(
  dataTransfer: DataTransfer
): Promise<{
  videos: VideoItem[];
  folders: FileSystemDirectoryHandle[];
}> {
  const videos: VideoItem[] = [];
  const folders: FileSystemDirectoryHandle[] = [];

  const items = Array.from(dataTransfer.items ?? []);
  let handledViaFs = false;

  for (const item of items) {
    if (
      item.kind === "file" &&
      typeof item.getAsFileSystemHandle === "function"
    ) {
      try {
        const handle = await item.getAsFileSystemHandle();
        if (handle) {
          handledViaFs = true;
          if (handle.kind === "directory") {
            folders.push(handle as FileSystemDirectoryHandle);
          } else if (
            handle.kind === "file" &&
            isSupportedVideoFilename(handle.name)
          ) {
            const fh = handle as FileSystemFileHandle;
            const file = await fh.getFile();
            videos.push(
              createVideoItemFromFile(file, "fs-handle", { handle: fh })
            );
          }
        }
      } catch {
        // Fallback below
      }
    }
  }

  if (!handledViaFs) {
    const files = Array.from(dataTransfer.files ?? []);
    for (const file of files) {
      if (isSupportedVideoFilename(file.name) || file.type.startsWith("video/")) {
        videos.push(createVideoItemFromFile(file, "session-file"));
      }
    }
  }

  return { videos, folders };
}
