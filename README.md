<div align="center">
  <img src="public/logo/veditoplay-logo.svg" alt="VeditoPlay Logo" width="280" />
  <p><strong>Your Personal Video Player.</strong></p>
  <p>A free, modern, customizable, 100% client-side video player &amp; installable PWA built with Next.js App Router, TypeScript, and Tailwind CSS.</p>

  <p>
    <a href="https://github.com/NajilRahman/veditoplay/actions/workflows/ci.yml"><img src="https://github.com/NajilRahman/veditoplay/actions/workflows/ci.yml/badge.svg" alt="CI Status" /></a>
    <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PWA-Installable-FF8A00" alt="Installable PWA" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" /></a>
  </p>
</div>

---

VeditoPlay plays videos directly from your device using native browser File APIs and temporary object URLs. **No backend, no database, no user accounts, and no video uploads.**

---

## Screenshots

### Video Player & Subtitle Engine (Desktop)
![VeditoPlay Video Player with SRT Subtitles](docs/screenshots/player-desktop.png)

### First-Time Permission Flow & Homepage
| Homepage | Welcome & Permission Access |
| --- | --- |
| ![VeditoPlay Homepage](docs/screenshots/home-desktop.png) | ![VeditoPlay Welcome Access](docs/screenshots/welcome-desktop.png) |

### File Explorer (This PC), Playlists & Settings
| This PC File Explorer | Playlists Manager |
| --- | --- |
| ![VeditoPlay This PC Explorer](docs/screenshots/files-desktop.png) | ![VeditoPlay Playlists](docs/screenshots/playlists-desktop.png) |

| Settings & Shortcuts | Mobile Player Layout |
| --- | --- |
| ![VeditoPlay Settings](docs/screenshots/settings-desktop.png) | <img src="docs/screenshots/player-mobile.png" alt="VeditoPlay Mobile Layout" width="260" /> |

---

## Features

- **Custom File Explorer (`This PC`)**: Browse browser-authorized folders with Back/Forward/Up navigation, breadcrumbs, Grid/List views, recursive search, sorting, format filters, drag-and-drop, and lazy canvas thumbnails.
- **Permission-First File Access**: Uses `showOpenFilePicker()` and `showDirectoryPicker()` where supported, stores directory handles locally in IndexedDB, handles permission renewal/disconnect cleanly, and falls back to `<input type="file">` and `webkitdirectory` on unsupported browsers.
- **Full-Featured Video Player**:
  - Play/Pause, Next/Previous, Seek `-10s` / `+10s`, Timeline hover preview, Volume/Mute, Playback speed (`0.25x`–`4x`), Theater Mode, Picture-in-Picture, Fullscreen, and auto-hiding controls.
  - Display modes: `Auto`, `Fit`, `Fill`, `Stretch`, `Zoom`, `Center`.
  - Aspect ratios: `Auto`, `1:1`, `4:3`, `16:9`, `16:10`, `21:9`, and `Custom`.
  - Video transforms & adjustments: Rotate `90°`/`180°`/`270°`, Mirror H/V, Brightness, Contrast, Saturation, Grayscale, Hue.
  - Subtitles: `.vtt` and `.srt` (auto-converted to WebVTT in-browser), customizable font size, color, background opacity, position (`Bottom`/`Middle`/`Top`), and subtitle delay (`-10s` to `+10s`).
  - Web Audio API delay (`0` to `+2000ms`) and `audioTracks` detection where supported.
  - Keyboard shortcuts (`Space`, `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `M`, `F`, `C`, `P`, `Escape`).
- **Playlists, Recent & Favorites**: Create, rename, delete, reorder (drag & drop or arrow buttons), shuffle, repeat (`off` / `all` / `one`), resume playback prompts, and local history clearing.
- **Installable PWA & Offline App Shell**: `public/manifest.webmanifest` + `public/sw.js` caches the app UI shell without caching private user video files.
- **Desktop & Mobile Layouts**: Dedicated desktop sidebar/top-bar layout and mobile touch player with bottom navigation.
- **SEO / GEO / AEO Ready**: Unique metadata per route, canonical URLs, Open Graph, Twitter cards, JSON-LD (`WebSite`, `Organization`, `SoftwareApplication`, `FAQPage`), `sitemap.xml`, and `robots.txt`.

---

## Getting Started

### Prerequisites

- Node.js 18.18+ (recommended Node 20 or 22)
- npm 9+

### Installation & Local Development

```bash
git clone https://github.com/NajilRahman/veditoplay.git
cd veditoplay
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Type Checking, Linting, and Production Build

```bash
npx tsc --noEmit
npm run lint
npm run build
npm start
```

---

## Environment Variables

VeditoPlay runs entirely client-side and requires **zero secrets or API keys**.

Optional public variable for canonical URLs, Open Graph metadata, and `sitemap.xml`:

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://veditoplay.pdfedito.net` | Base public URL of your deployed VeditoPlay instance (no trailing slash). |

Copy `.env.example` to `.env.local` if you want to customize `NEXT_PUBLIC_SITE_URL`.

Also update the sitemap URL in `public/robots.txt` if you deploy to a custom domain.

---

## Testing Guide

### 1. Testing Local File Access
1. Open `/player` or `/files`.
2. On first visit, review the **Welcome to VeditoPlay** access screen and click **Open Video** or **Choose Video Folder**.
3. On Chromium-based desktop browsers (Chrome, Edge), `showDirectoryPicker()` / `showOpenFilePicker()` lets you pick a folder and remember the handle in IndexedDB. Refreshing the page shows **Reconnect Access** on saved folders until re-authorized by a user click.
4. On browsers without File System Access API (Firefox, Safari), VeditoPlay automatically falls back to native `<input type="file">` / `webkitdirectory`.
5. Test dragging & dropping an `.mp4` / `.webm` video file and an `.srt` or `.vtt` subtitle file onto the player stage.

### 2. Testing PWA Installation
1. Build and run the production server (Service Workers require `https://` or `http://localhost`):
   ```bash
   npm run build
   npm start
   ```
2. Visit `http://localhost:3000` in Chrome or Microsoft Edge.
3. Click **Install App** in the header, homepage hero, or **Settings → App & PWA** (or use the browser address bar install icon).
4. Verify the app launches in a standalone window without browser tabs (`start_url: /player`) and the Install button hides automatically when running standalone.
5. On iOS Safari, tap **Share → Add to Home Screen**; on Android Chrome, tap **⋮ → Install app**.

### 3. Testing Offline App Shell Behavior
1. Open `http://localhost:3000/player` once in production mode (`npm start`) so `sw.js` activates and caches the application shell.
2. Open Chrome DevTools → **Application → Service Workers** and verify `sw.js` is activated and running.
3. Toggle **Offline** in DevTools → Network and reload `/player`, `/files`, `/playlists`, `/settings`, or navigate to an uncached route to verify `/offline` fallback behavior.
4. Verify local device videos still play offline while no user media is stored in Service Worker caches.

---

## Deploying to Vercel (Free Tier)

VeditoPlay requires **no backend, no database, and no paid add-ons** and deploys directly on Vercel's free Hobby tier:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/NajilRahman/veditoplay)

Or deploy manually:
1. Import `NajilRahman/veditoplay` in [Vercel](https://vercel.com/new).
2. Optionally add `NEXT_PUBLIC_SITE_URL` under **Settings → Environment Variables** (for example `https://veditoplay.pdfedito.net`).
3. Click **Deploy**. Vercel runs `npm run build` automatically and serves all Next.js pages, manifest, service worker, and static assets over HTTPS.

---

## License

Licensed under the [MIT License](LICENSE).
