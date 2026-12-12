import { CSSProperties } from "react";
import {
  AspectRatioOption,
  VideoAdjustments,
  VideoDisplaySettings,
} from "@/types/video";

export function formatDuration(seconds?: number): string {
  if (seconds === undefined || !Number.isFinite(seconds) || seconds < 0) {
    return "--:--";
  }
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx++;
  }
  return `${value >= 100 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${
    units[idx]
  }`;
}

export function formatRelativeDate(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function getAspectRatioNumeric(
  option: AspectRatioOption,
  customW: number,
  customH: number
): number | null {
  switch (option) {
    case "auto":
      return null;
    case "1:1":
      return 1;
    case "4:3":
      return 4 / 3;
    case "16:9":
      return 16 / 9;
    case "16:10":
      return 16 / 10;
    case "21:9":
      return 21 / 9;
    case "custom":
      if (customW > 0 && customH > 0) return customW / customH;
      return null;
  }
}

export function buildVideoFilterCss(adj: VideoAdjustments): string {
  const parts: string[] = [];
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturation !== 100) parts.push(`saturate(${adj.saturation}%)`);
  if (adj.grayscale !== 0) parts.push(`grayscale(${adj.grayscale}%)`);
  if (adj.hue !== 0) parts.push(`hue-rotate(${adj.hue}deg)`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

export function computeVideoStageStyles(
  display: VideoDisplaySettings,
  adjustments: VideoAdjustments,
  stageSize: { width: number; height: number },
  videoNaturalSize: { width: number; height: number }
): {
  frameStyle: CSSProperties;
  videoStyle: CSSProperties;
} {
  const targetRatio = getAspectRatioNumeric(
    display.aspectRatio,
    display.customAspectWidth,
    display.customAspectHeight
  );

  // Frame box matches either full stage or the largest box with chosen aspect ratio
  let frameWidth = stageSize.width || 0;
  let frameHeight = stageSize.height || 0;
  const frameStyle: CSSProperties = {
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  if (targetRatio && stageSize.width > 0 && stageSize.height > 0) {
    const stageRatio = stageSize.width / stageSize.height;
    if (stageRatio > targetRatio) {
      frameHeight = stageSize.height;
      frameWidth = Math.round(stageSize.height * targetRatio);
    } else {
      frameWidth = stageSize.width;
      frameHeight = Math.round(stageSize.width / targetRatio);
    }
    frameStyle.width = `${frameWidth}px`;
    frameStyle.height = `${frameHeight}px`;
  } else {
    frameStyle.width = "100%";
    frameStyle.height = "100%";
  }

  // Transform components: rotation, mirror, zoom
  const transforms: string[] = [];
  if (display.rotation !== 0) {
    transforms.push(`rotate(${display.rotation}deg)`);
  }
  const scaleX = display.flipHorizontal ? -1 : 1;
  const scaleY = display.flipVertical ? -1 : 1;
  if (scaleX !== 1 || scaleY !== 1) {
    transforms.push(`scale(${scaleX}, ${scaleY})`);
  }

  let objectFit: CSSProperties["objectFit"] = "contain";
  let width: CSSProperties["width"] = "100%";
  let height: CSSProperties["height"] = "100%";
  let maxWidth: CSSProperties["maxWidth"] = "100%";
  let maxHeight: CSSProperties["maxHeight"] = "100%";

  switch (display.displayMode) {
    case "auto":
    case "fit":
      objectFit = "contain";
      break;
    case "fill":
      objectFit = "cover";
      break;
    case "stretch":
      objectFit = "fill";
      break;
    case "zoom":
      objectFit = "cover";
      transforms.push("scale(1.22)");
      break;
    case "center":
      objectFit = "none";
      if (videoNaturalSize.width > 0 && videoNaturalSize.height > 0) {
        width = `${videoNaturalSize.width}px`;
        height = `${videoNaturalSize.height}px`;
        maxWidth = "none";
        maxHeight = "none";
      }
      break;
  }

  // Adjust scale when rotated 90 or 270 deg in Fit mode so video fits cleanly
  if (
    (display.rotation === 90 || display.rotation === 270) &&
    frameWidth > 0 &&
    frameHeight > 0 &&
    display.displayMode !== "center"
  ) {
    const fitScale = Math.min(frameWidth / frameHeight, frameHeight / frameWidth);
    if (display.displayMode === "fit" || display.displayMode === "auto") {
      transforms.push(`scale(${fitScale.toFixed(4)})`);
    }
  }

  const videoStyle: CSSProperties = {
    width,
    height,
    maxWidth,
    maxHeight,
    objectFit,
    transform: transforms.length > 0 ? transforms.join(" ") : undefined,
    filter: buildVideoFilterCss(adjustments),
    transition: "transform 160ms ease, filter 80ms linear",
  };

  return { frameStyle, videoStyle };
}
