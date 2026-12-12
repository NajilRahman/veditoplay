import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaylistsWorkspace } from "@/components/playlists/PlaylistsWorkspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Free Video Playlists - Organize Local Queues",
  description:
    "Create, reorder, shuffle, and repeat free playlists of your local device videos using VeditoPlay.",
  path: "/playlists",
  keywords: ["free video playlist player", "local video queue browser"],
});

export default function PlaylistsPage() {
  return (
    <AppShell sectionLabel="Playlists">
      <PlaylistsWorkspace />
    </AppShell>
  );
}
