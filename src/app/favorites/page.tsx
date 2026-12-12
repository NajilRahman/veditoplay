import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { FavoritesWorkspace } from "@/components/library/FavoritesWorkspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Favorite Videos",
  description:
    "Access your starred local video files quickly inside VeditoPlay.",
  path: "/favorites",
});

export default function FavoritesPage() {
  return (
    <AppShell sectionLabel="Favorites">
      <FavoritesWorkspace />
    </AppShell>
  );
}
