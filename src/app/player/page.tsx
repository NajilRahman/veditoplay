import React from "react";
import { PlayerClientView } from "@/app/player/PlayerClientView";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Video Player - Play Local Videos Online",
  description:
    "Watch local videos directly in your browser with VeditoPlay. Customize display mode, aspect ratio, playback speed, subtitles, audio sync, and video filters.",
  path: "/player",
});

export default function PlayerPage() {
  return <PlayerClientView />;
}
