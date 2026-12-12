import React from "react";
import { FileExplorerWorkspace } from "@/components/explorer/FileExplorerWorkspace";
import { AppShell } from "@/components/layout/AppShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Files (This PC) - Browse Local Videos",
  description:
    "Browse authorized local folders and video files inside VeditoPlay's Windows-style file explorer without uploading anything.",
  path: "/files",
});

export default function FilesPage() {
  return (
    <AppShell sectionLabel="Files (This PC)">
      <FileExplorerWorkspace />
    </AppShell>
  );
}
