import React from "react";
import { FileExplorerWorkspace } from "@/components/explorer/FileExplorerWorkspace";
import { AppShell } from "@/components/layout/AppShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Files (This PC) - Free Local Video Folder Explorer",
  description:
    "Browse authorized local folders and video files inside VeditoPlay's free Windows-style file explorer without uploading anything.",
  path: "/files",
  keywords: [
    "free local video explorer",
    "play videos from pc folder",
    "browser file explorer video player",
  ],
});

export default function FilesPage() {
  return (
    <AppShell sectionLabel="Files (This PC)">
      <FileExplorerWorkspace />
    </AppShell>
  );
}
