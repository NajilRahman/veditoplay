"use client";

import React, { useEffect, useRef, useState } from "react";
import { Film } from "lucide-react";
import { extractVideoMetadataAndThumbnail } from "@/lib/file-system";
import { VideoItem } from "@/types/video";

interface VideoThumbnailProps {
  video: VideoItem;
  onMetadataResolved?: (
    videoId: string,
    meta: { duration?: number; thumbnailDataUrl?: string }
  ) => void;
  className?: string;
}

const metadataCache = new Map<
  string,
  { duration?: number; thumbnailDataUrl?: string }
>();

export function VideoThumbnail({
  video,
  onMetadataResolved,
  className = "",
}: VideoThumbnailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [thumb, setThumb] = useState<string | undefined>(
    video.thumbnailDataUrl ?? metadataCache.get(video.id)?.thumbnailDataUrl
  );
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || thumb || !video.file) return;
    const cached = metadataCache.get(video.id);
    if (cached) {
      if (cached.thumbnailDataUrl) setThumb(cached.thumbnailDataUrl);
      return;
    }

    let cancelled = false;
    extractVideoMetadataAndThumbnail(video.file).then((meta) => {
      if (cancelled) return;
      metadataCache.set(video.id, {
        duration: meta.duration,
        thumbnailDataUrl: meta.thumbnailDataUrl,
      });
      if (meta.thumbnailDataUrl) {
        setThumb(meta.thumbnailDataUrl);
      }
      if (meta.duration || meta.thumbnailDataUrl) {
        onMetadataResolved?.(video.id, {
          duration: meta.duration,
          thumbnailDataUrl: meta.thumbnailDataUrl,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [onMetadataResolved, thumb, video.file, video.id, visible]);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center overflow-hidden bg-[var(--vp-bg)] ${className}`}
    >
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt={`Preview frame of ${video.name}`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <Film className="h-7 w-7 text-[var(--vp-text-secondary)]/60" />
      )}
    </div>
  );
}
