"use client";

import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { VideoPlayerWorkspace } from "@/components/player/VideoPlayerWorkspace";
import { useVedito } from "@/context/VeditoProvider";

export function PlayerClientView() {
  const { player } = useVedito();
  return (
    <AppShell
      hideSidebar={player.isTheaterMode}
      hideChrome={player.isFullscreen}
      sectionLabel="Video Player"
    >
      <VideoPlayerWorkspace />
    </AppShell>
  );
}
