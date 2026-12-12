"use client";

import { useEffect } from "react";

export interface ShortcutHandlers {
  enabled: boolean;
  onTogglePlay: () => void;
  onSeekBackward: () => void;
  onSeekForward: () => void;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onToggleSubtitles: () => void;
  onTogglePip: () => void;
  onEscape: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") {
    // Allow Space/Arrows on range sliders inside controls only if not text input
    if (tag === "input" && (target as HTMLInputElement).type === "range") {
      return false;
    }
    return true;
  }
  return target.isContentEditable;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  useEffect(() => {
    if (!handlers.enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableElement(e.target)) return;

      switch (e.code) {
        case "Space":
          e.preventDefault();
          handlers.onTogglePlay();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handlers.onSeekBackward();
          break;
        case "ArrowRight":
          e.preventDefault();
          handlers.onSeekForward();
          break;
        case "ArrowUp":
          e.preventDefault();
          handlers.onVolumeUp();
          break;
        case "ArrowDown":
          e.preventDefault();
          handlers.onVolumeDown();
          break;
        case "KeyM":
          e.preventDefault();
          handlers.onToggleMute();
          break;
        case "KeyF":
          e.preventDefault();
          handlers.onToggleFullscreen();
          break;
        case "KeyC":
          e.preventDefault();
          handlers.onToggleSubtitles();
          break;
        case "KeyP":
          e.preventDefault();
          handlers.onTogglePip();
          break;
        case "Escape":
          handlers.onEscape();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);
}
