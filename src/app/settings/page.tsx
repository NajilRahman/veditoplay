import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SettingsWorkspace } from "@/components/settings/SettingsWorkspace";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Settings & Keyboard Shortcuts",
  description:
    "Configure theme, playback defaults, subtitle appearance, folder permissions, PWA installation, and local privacy settings in VeditoPlay.",
  path: "/settings",
});

export default function SettingsPage() {
  return (
    <AppShell sectionLabel="Settings">
      <SettingsWorkspace />
    </AppShell>
  );
}
