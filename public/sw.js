const CACHE_VERSION = "v2";
const SHELL_CACHE = `veditoplay-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `veditoplay-runtime-${CACHE_VERSION}`;

const PRECACHE_URLS = [
  "/",
  "/player",
  "/files",
  "/playlists",
  "/recent",
  "/favorites",
  "/settings",
  "/about",
  "/faq",
  "/privacy",
  "/terms",
  "/offline",
  "/manifest.webmanifest",
  "/logo/veditoplay-mark.svg",
  "/logo/veditoplay-logo.svg",
  "/logo/veditoplay-mono.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/favicon.ico",
];

const MEDIA_EXTENSIONS = [
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v",
  ".mkv",
  ".avi",
  ".wmv",
  ".3gp",
  ".mpeg",
  ".mpg",
  ".ts",
  ".m2ts",
  ".flv",
];

function isPrivateOrMediaRequest(request, url) {
  if (request.headers.has("range")) return true;
  if (url.protocol !== "http:" && url.protocol !== "https:") return true;
  const lowerPath = url.pathname.toLowerCase();
  return MEDIA_EXTENSIONS.some((ext) => lowerPath.endsWith(ext));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      const runtimeCache = await caches.open(RUNTIME_CACHE);
      const staticAssetUrls = new Set();

      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          const req = new Request(url, { cache: "reload" });
          const res = await fetch(req);
          if (res && res.ok) {
            await shellCache.put(req, res.clone());
            const contentType = res.headers.get("content-type") || "";
            if (contentType.includes("text/html")) {
              const html = await res.text();
              const matches = html.match(/\/_next\/static\/[^"'\s<>\\]+/g);
              if (matches) {
                for (const assetPath of matches) {
                  staticAssetUrls.add(assetPath);
                }
              }
            }
          }
        })
      );

      await Promise.allSettled(
        Array.from(staticAssetUrls).map((assetUrl) =>
          runtimeCache.add(new Request(assetUrl, { cache: "reload" }))
        )
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isPrivateOrMediaRequest(request, url)) return;

  // Navigation requests: network-first, falling back to cached shell / offline page
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await caches.match(request, { ignoreSearch: true });
          if (cached) return cached;
          const offlineFallback = await caches.match("/offline");
          if (offlineFallback) return offlineFallback;
          return new Response(
            "VeditoPlay is offline and this page is not cached yet.",
            {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            }
          );
        }
      })()
    );
    return;
  }

  // Immutable Next.js static bundles and font assets: cache-first
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(RUNTIME_CACHE);
          cache.put(request, response.clone());
        }
        return response;
      })()
    );
    return;
  }

  // Other static app assets (icons, logos, manifest, RSC/data): stale-while-revalidate
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      const fetchPromise = fetch(request)
        .then(async (response) => {
          if (response && response.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) return cached;
      const network = await fetchPromise;
      if (network) return network;
      return Response.error();
    })()
  );
});
