export type PlatformInstallTarget =
  | "chromium-desktop"
  | "android-chrome"
  | "ios-safari"
  | "macos-safari"
  | "firefox-or-other";

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

export function detectInstallPlatform(): PlatformInstallTarget {
  if (typeof navigator === "undefined") return "chromium-desktop";
  const ua = navigator.userAgent.toLowerCase();
  const isIos =
    /iphone|ipad|ipod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIos) return "ios-safari";
  if (/android/.test(ua)) return "android-chrome";
  if (/firefox/.test(ua)) return "firefox-or-other";
  if (/safari/.test(ua) && !/chrome|chromium|edg/.test(ua)) {
    return "macos-safari";
  }
  return "chromium-desktop";
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });
    return registration;
  } catch {
    return null;
  }
}
