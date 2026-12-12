import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { RecentWorkspace } from "@/components/library/RecentWorkspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Recently Played Videos",
  description:
    "Resume recently watched local videos from your last playback position in VeditoPlay.",
  path: "/recent",
});

export default function RecentPage() {
  return (
    <AppShell sectionLabel="Recent">
      <RecentWorkspace />
    </AppShell>
  );
}
