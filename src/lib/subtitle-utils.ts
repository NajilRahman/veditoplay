import { SubtitleCue, SubtitleTrackItem } from "@/types/video";

function parseTimestampToSeconds(raw: string): number | null {
  const clean = raw.trim().replace(",", ".");
  const parts = clean.split(":");
  if (parts.length === 3) {
    const hours = Number(parts[0]);
    const mins = Number(parts[1]);
    const secs = Number(parts[2]);
    if ([hours, mins, secs].some((n) => Number.isNaN(n))) return null;
    return hours * 3600 + mins * 60 + secs;
  }
  if (parts.length === 2) {
    const mins = Number(parts[0]);
    const secs = Number(parts[1]);
    if ([mins, secs].some((n) => Number.isNaN(n))) return null;
    return mins * 60 + secs;
  }
  return null;
}

export function formatSecondsToVttTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);

  const hh = String(hrs).padStart(2, "0");
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  const mmm = String(Math.min(999, ms)).padStart(3, "0");
  return `${hh}:${mm}:${ss}.${mmm}`;
}

function sanitizeCueText(raw: string): string {
  // Strip common SRT/HTML tags while preserving line breaks cleanly
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/\{\\an\d+\}/g, "")
    .trim();
}

export function parseSubtitleCues(
  content: string,
  format: "srt" | "vtt"
): SubtitleCue[] {
  const normalized = content
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];
  let cueCounter = 1;

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);
    if (lines.length === 0) continue;

    // Skip WEBVTT header / NOTE / STYLE blocks
    if (
      format === "vtt" &&
      (lines[0].startsWith("WEBVTT") ||
        lines[0].startsWith("NOTE") ||
        lines[0].startsWith("STYLE") ||
        lines[0].startsWith("REGION"))
    ) {
      continue;
    }

    const timingIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingIndex === -1) continue;

    const timingLine = lines[timingIndex];
    const [startRaw, endRest] = timingLine.split("-->");
    if (!startRaw || !endRest) continue;

    const endRaw = endRest.trim().split(/\s+/)[0];
    const startTime = parseTimestampToSeconds(startRaw);
    const endTime = parseTimestampToSeconds(endRaw);
    if (startTime === null || endTime === null) continue;

    const textLines = lines.slice(timingIndex + 1);
    const text = sanitizeCueText(textLines.join("\n"));
    if (!text) continue;

    cues.push({
      id: cueCounter++,
      startTime,
      endTime: Math.max(endTime, startTime + 0.1),
      text,
    });
  }

  return cues.sort((a, b) => a.startTime - b.startTime);
}

export function cuesToVtt(cues: SubtitleCue[], delaySeconds = 0): string {
  const lines = ["WEBVTT", ""];
  for (const cue of cues) {
    const start = Math.max(0, cue.startTime + delaySeconds);
    const end = Math.max(start + 0.1, cue.endTime + delaySeconds);
    lines.push(
      `${formatSecondsToVttTimestamp(start)} --> ${formatSecondsToVttTimestamp(end)}`
    );
    lines.push(cue.text);
    lines.push("");
  }
  return lines.join("\n");
}

export function srtToVtt(srtContent: string, delaySeconds = 0): string {
  const cues = parseSubtitleCues(srtContent, "srt");
  return cuesToVtt(cues, delaySeconds);
}

export async function createSubtitleTrackFromFile(
  file: File,
  delaySeconds = 0
): Promise<SubtitleTrackItem> {
  const lower = file.name.toLowerCase();
  const format: "srt" | "vtt" = lower.endsWith(".srt") ? "srt" : "vtt";
  const rawContent = await file.text();
  const cues = parseSubtitleCues(rawContent, format);
  const vttContent = cuesToVtt(cues, delaySeconds);
  const blob = new Blob([vttContent], { type: "text/vtt;charset=utf-8" });
  const vttUrl = URL.createObjectURL(blob);

  return {
    id: `sub:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
    label: file.name.replace(/\.(srt|vtt)$/i, ""),
    language: "en",
    format,
    rawContent,
    vttContent,
    vttUrl,
    cues,
  };
}

export function rebuildSubtitleTrackWithDelay(
  track: SubtitleTrackItem,
  delaySeconds: number
): SubtitleTrackItem {
  if (track.vttUrl) {
    URL.revokeObjectURL(track.vttUrl);
  }
  const vttContent = cuesToVtt(track.cues, delaySeconds);
  const blob = new Blob([vttContent], { type: "text/vtt;charset=utf-8" });
  const vttUrl = URL.createObjectURL(blob);
  return {
    ...track,
    vttContent,
    vttUrl,
  };
}

export function getActiveSubtitleCues(
  cues: SubtitleCue[],
  currentTimeSeconds: number,
  delaySeconds = 0
): SubtitleCue[] {
  // Positive delay shows subtitles later; compare against adjusted timeline
  const adjustedTime = currentTimeSeconds - delaySeconds;
  return cues.filter(
    (cue) => adjustedTime >= cue.startTime && adjustedTime <= cue.endTime
  );
}
