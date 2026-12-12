"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  detectInstallPlatform,
  isStandaloneDisplayMode,
  PlatformInstallTarget,
  registerServiceWorker,
} from "@/lib/pwa-utils";

export interface UsePwaInstallResult {
  isStandalone: boolean;
  isInstalled: boolean;
  canPromptInstall: boolean;
  isOnline: boolean;
  platform: PlatformInstallTarget;
  swReady: boolean;
  installModalOpen: boolean;
  setInstallModalOpen: (open: boolean) => void;
  triggerInstall: () => Promise<"accepted" | "dismissed" | "manual-guide">;
}

export function usePwaInstall(): UsePwaInstallResult {
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canPromptInstall, setCanPromptInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [wasInstalled, setWasInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [swReady, setSwReady] = useState(false);
  const [platform, setPlatform] =
    useState<PlatformInstallTarget>("chromium-desktop");
  const [installModalOpen, setInstallModalOpen] = useState(false);

  useEffect(() => {
    setIsStandalone(isStandaloneDisplayMode());
    setIsOnline(navigator.onLine);
    setPlatform(detectInstallPlatform());

    registerServiceWorker().then((reg) => {
      if (reg) setSwReady(true);
    });

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayChange = () => {
      setIsStandalone(isStandaloneDisplayMode());
    };
    mediaQuery.addEventListener("change", handleDisplayChange);

    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setCanPromptInstall(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanPromptInstall(false);
      setWasInstalled(true);
      setIsStandalone(true);
      setInstallModalOpen(false);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      mediaQuery.removeEventListener("change", handleDisplayChange);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    const deferred = deferredPromptRef.current;
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      deferredPromptRef.current = null;
      setCanPromptInstall(false);
      if (choice.outcome === "accepted") {
        setWasInstalled(true);
      }
      return choice.outcome;
    }

    // No native browser install prompt available (e.g. iOS Safari or Firefox):
    // open accurate platform-specific installation instructions modal.
    setInstallModalOpen(true);
    return "manual-guide";
  }, []);

  return {
    isStandalone,
    isInstalled: isStandalone || wasInstalled,
    canPromptInstall,
    isOnline,
    platform,
    swReady,
    installModalOpen,
    setInstallModalOpen,
    triggerInstall,
  };
}
