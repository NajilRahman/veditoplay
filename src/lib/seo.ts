import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://veditoplay.pdfedito.net";

export const SITE_NAME = "VeditoPlay";
export const SITE_TAGLINE = "Your Personal Video Player.";
export const SITE_DESCRIPTION =
  "Play videos directly from your device with VeditoPlay, a free customizable video player. Enjoy fullscreen, subtitles, playlists, playback controls and offline PWA installation.";

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  absoluteTitle?: boolean;
}): Metadata {
  const canonical = `${SITE_URL}${path === "/" ? "" : path}`;
  const fullTitle = absoluteTitle ? { absolute: title } : title;

  return {
    title: fullTitle,
    description,
    keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1440,
          height: 900,
          alt: "VeditoPlay free browser video player interface playing local video with SRT subtitles",
        },
        {
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
          alt: "VeditoPlay geometric orange play logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og-image.png`],
    },
  };
}
