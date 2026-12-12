import React from "react";
import { PlayerClientView } from "@/app/player/PlayerClientView";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Free Online Video Player - Play Local Videos From Your Device",
  description:
    "Watch local videos directly in your browser for free with VeditoPlay. Customize display mode, aspect ratio, playback speed, SRT/VTT subtitles, audio sync, and video filters.",
  path: "/player",
  keywords: [
    "free online video player",
    "play local video in browser",
    "free video player with subtitles",
    "browser mp4 player",
  ],
});

export default function PlayerPage() {
  return <PlayerClientView />;
}
