import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://veditoplay.vercel.app";

export const SITE_NAME = "VeditoPlay";
export const SITE_TAGLINE = "Your Personal Video Player.";
export const SITE_DESCRIPTION =
  "Play videos directly from your device with VeditoPlay, a free customizable video player. Enjoy fullscreen, subtitles, playlists, playback controls and offline PWA installation.";

export function buildPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const canonical = `${SITE_URL}${path === "/" ? "" : path}`;
  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
          alt: "VeditoPlay geometric orange play logo",
        },
      ],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [`${SITE_URL}/icons/icon-512.png`],
    },
  };
}
