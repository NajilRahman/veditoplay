import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PlaylistsWorkspace } from "@/components/playlists/PlaylistsWorkspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Playlists - Organize Local Video Queues",
  description:
    "Create, reorder, shuffle, and repeat playlists of your local device videos using VeditoPlay.",
  path: "/playlists",
});

export default function PlaylistsPage() {
  return (
    <AppShell sectionLabel="Playlists">
      <PlaylistsWorkspace />
    </AppShell>
  );
}
