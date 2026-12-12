"use client";

import { useCallback, useEffect, useState } from "react";
import {
  clearFileHandleRecords,
  clearFolderRecords,
  deleteFolderRecord,
  loadFileHandleRecord,
  loadFolderRecords,
  saveFileHandleRecord,
  saveFolderRecord,
} from "@/lib/storage";
import {
  createVideoItemFromFile,
  isSupportedVideoFilename,
  pickDirectoryWithSystemApi,
  pickVideoFilesWithSystemApi,
  queryHandlePermission,
  requestHandlePermission,
  resolveFileHandleInFolder,
  supportsDirectoryPicker,
  supportsOpenFilePicker,
  VIDEO_ACCEPT_ATTRIBUTE,
} from "@/lib/file-system";
import {
  FolderHint,
  PermissionStatusState,
  SavedFolderRoot,
  VideoItem,
} from "@/types/video";

export interface FileAccessMessage {
  type: "info" | "success" | "warning" | "error";
  text: string;
}

export function useFileAccess() {
  const [folders, setFolders] = useState<SavedFolderRoot[]>([]);
  const [sessionVideos, setSessionVideos] = useState<VideoItem[]>([]);
  const [loadingFolders, setLoadingFolders] = useState(true);
  const [accessMessage, setAccessMessage] = useState<FileAccessMessage | null>(
    null
  );

  const [fsApiSupported, setFsApiSupported] = useState({
    directory: false,
    file: false,
    checked: false,
  });

  useEffect(() => {
    setFsApiSupported({
      directory: supportsDirectoryPicker(),
      file: supportsOpenFilePicker(),
      checked: true,
    });
  }, []);

  const refreshSavedFolders = useCallback(async () => {
    setLoadingFolders(true);
    try {
      const records = await loadFolderRecords();
      const hydrated: SavedFolderRoot[] = await Promise.all(
        records.map(async (rec) => {
          const permission = rec.handle
            ? await queryHandlePermission(rec.handle, "read")
            : ("unsupported" as PermissionStatusState);
          return {
            id: rec.id,
            name: rec.name,
            hint: rec.hint,
            addedAt: rec.addedAt,
            permission,
            handle: rec.handle,
          };
        })
      );
      setFolders(hydrated);
    } finally {
      setLoadingFolders(false);
    }
  }, []);

  useEffect(() => {
    refreshSavedFolders();
  }, [refreshSavedFolders]);

  const addVideoItemsToSession = useCallback((items: VideoItem[]) => {
    if (items.length === 0) return;
    setSessionVideos((prev) => {
      const map = new Map(prev.map((v) => [v.id, v]));
      for (const item of items) {
        map.set(item.id, item);
      }
      return Array.from(map.values());
    });
  }, []);

  const persistFileHandleIfAvailable = useCallback(async (item: VideoItem) => {
    if (!item.handle) return;
    await saveFileHandleRecord({
      id: item.id,
      name: item.name,
      folderId: item.folderId,
      relativePath: item.relativePath,
      addedAt: Date.now(),
      handle: item.handle,
    });
  }, []);

  const openFallbackFileInput = useCallback(
    (multiple: boolean): Promise<VideoItem[]> => {
      return new Promise((resolve) => {
        const input = document.createElement("input");
        input.type = "file";
        input.multiple = multiple;
        input.accept = VIDEO_ACCEPT_ATTRIBUTE;
        input.style.display = "none";

        let cleaned = false;
        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          input.remove();
        };

        input.onchange = () => {
          const files = Array.from(input.files ?? []).filter(
            (f) => isSupportedVideoFilename(f.name) || f.type.startsWith("video/")
          );
          const items = files.map((f) =>
            createVideoItemFromFile(f, "session-file")
          );
          addVideoItemsToSession(items);
          cleanup();
          resolve(items);
        };

        input.oncancel = () => {
          cleanup();
          resolve([]);
        };

        document.body.appendChild(input);
        input.click();
      });
    },
    [addVideoItemsToSession]
  );

  const openFallbackFolderInput = useCallback((): Promise<VideoItem[]> => {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.multiple = true;
      input.setAttribute("webkitdirectory", "");
      input.accept = VIDEO_ACCEPT_ATTRIBUTE;
      input.style.display = "none";

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        input.remove();
      };

      input.onchange = () => {
        const files = Array.from(input.files ?? []).filter(
          (f) => isSupportedVideoFilename(f.name) || f.type.startsWith("video/")
        );
        const items = files.map((f) =>
          createVideoItemFromFile(f, "folder-fallback", {
            relativePath:
              (f as File & { webkitRelativePath?: string }).webkitRelativePath ||
              f.name,
          })
        );
        addVideoItemsToSession(items);
        if (items.length > 0) {
          setAccessMessage({
            type: "info",
            text: `Loaded ${items.length} video(s) for this session. Folder persistence requires a Chromium browser supporting File System Access.`,
          });
        }
        cleanup();
        resolve(items);
      };

      input.oncancel = () => {
        cleanup();
        resolve([]);
      };

      document.body.appendChild(input);
      input.click();
    });
  }, [addVideoItemsToSession]);

  const openVideos = useCallback(
    async (multiple = true): Promise<VideoItem[]> => {
      if (supportsOpenFilePicker()) {
        const result = await pickVideoFilesWithSystemApi(multiple);
        if (result.status === "granted") {
          const loaded: VideoItem[] = [];
          for (const handle of result.handles) {
            try {
              const file = await handle.getFile();
              const item = createVideoItemFromFile(file, "fs-handle", {
                handle,
              });
              loaded.push(item);
              await persistFileHandleIfAvailable(item);
            } catch {
              // Skip unreadable file
            }
          }
          addVideoItemsToSession(loaded);
          if (loaded.length > 0) {
            setAccessMessage({
              type: "success",
              text: `Opened ${loaded.length} video file${
                loaded.length > 1 ? "s" : ""
              } directly from your device.`,
            });
          }
          return loaded;
        }
        if (result.status === "cancelled") {
          setAccessMessage({
            type: "info",
            text: "File selection was cancelled.",
          });
          return [];
        }
        if (result.status === "denied") {
          setAccessMessage({
            type: "warning",
            text: result.error,
          });
          return [];
        }
      }

      // Fallback to native <input type="file">
      const fallbackItems = await openFallbackFileInput(multiple);
      if (fallbackItems.length > 0) {
        setAccessMessage({
          type: "success",
          text: `Selected ${fallbackItems.length} video file${
            fallbackItems.length > 1 ? "s" : ""
          }.`,
        });
      }
      return fallbackItems;
    },
    [
      addVideoItemsToSession,
      openFallbackFileInput,
      persistFileHandleIfAvailable,
    ]
  );

  const chooseFolder = useCallback(
    async (
      hint: FolderHint = "videos"
    ): Promise<{
      folder?: SavedFolderRoot;
      fallbackVideos?: VideoItem[];
      status: "granted" | "cancelled" | "denied" | "fallback";
    }> => {
      if (supportsDirectoryPicker()) {
        const result = await pickDirectoryWithSystemApi(hint);
        if (result.status === "granted") {
          // Reuse existing folder entry if same directory name/handle matches
          const existing = folders.find(async () => false);
          void existing;
          let matchedId: string | null = null;
          for (const f of folders) {
            if (f.handle && (await f.handle.isSameEntry(result.handle))) {
              matchedId = f.id;
              break;
            }
          }
          const folderId =
            matchedId ??
            `folder:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`;
          const newRoot: SavedFolderRoot = {
            id: folderId,
            name: result.handle.name,
            hint,
            addedAt: Date.now(),
            permission: "granted",
            handle: result.handle,
          };
          await saveFolderRecord({
            id: folderId,
            name: result.handle.name,
            hint,
            addedAt: newRoot.addedAt,
            handle: result.handle,
          });
          setFolders((prev) => {
            const others = prev.filter((item) => item.id !== folderId);
            return [newRoot, ...others];
          });
          setAccessMessage({
            type: "success",
            text: `Folder "${result.handle.name}" connected locally.`,
          });
          return { folder: newRoot, status: "granted" };
        }
        if (result.status === "cancelled") {
          setAccessMessage({
            type: "info",
            text: "Folder selection was cancelled.",
          });
          return { status: "cancelled" };
        }
        if (result.status === "denied") {
          setAccessMessage({
            type: "warning",
            text: result.error,
          });
          return { status: "denied" };
        }
      }

      // Fallback to webkitdirectory input
      const fallbackVideos = await openFallbackFolderInput();
      return { fallbackVideos, status: "fallback" };
    },
    [folders, openFallbackFolderInput]
  );

  const registerDroppedFolder = useCallback(
    async (dirHandle: FileSystemDirectoryHandle): Promise<SavedFolderRoot | null> => {
      const perm = await queryHandlePermission(dirHandle, "read");
      const granted =
        perm === "granted"
          ? "granted"
          : await requestHandlePermission(dirHandle, "read");
      if (granted !== "granted") {
        setAccessMessage({
          type: "warning",
          text: `Permission was denied for dropped folder "${dirHandle.name}".`,
        });
        return null;
      }

      const folderId = `folder:${Date.now()}:${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const root: SavedFolderRoot = {
        id: folderId,
        name: dirHandle.name,
        hint: "custom",
        addedAt: Date.now(),
        permission: "granted",
        handle: dirHandle,
      };
      await saveFolderRecord({
        id: folderId,
        name: dirHandle.name,
        hint: "custom",
        addedAt: root.addedAt,
        handle: dirHandle,
      });
      setFolders((prev) => [root, ...prev]);
      setAccessMessage({
        type: "success",
        text: `Added folder "${dirHandle.name}" from drag and drop.`,
      });
      return root;
    },
    []
  );

  const reconnectFolder = useCallback(
    async (folderId: string): Promise<boolean> => {
      const target = folders.find((f) => f.id === folderId);
      if (!target?.handle) return false;
      const status = await requestHandlePermission(target.handle, "read");
      setFolders((prev) =>
        prev.map((f) => (f.id === folderId ? { ...f, permission: status } : f))
      );
      if (status === "granted") {
        setAccessMessage({
          type: "success",
          text: `Reconnected folder "${target.name}".`,
        });
        return true;
      }
      setAccessMessage({
        type: "warning",
        text: `Permission for "${target.name}" was not granted.`,
      });
      return false;
    },
    [folders]
  );

  const forgetFolder = useCallback(async (folderId: string) => {
    await deleteFolderRecord(folderId);
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
    setSessionVideos((prev) => prev.filter((v) => v.folderId !== folderId));
    setAccessMessage({
      type: "info",
      text: "Folder disconnected and removed from VeditoPlay.",
    });
  }, []);

  const forgetAllFolders = useCallback(async () => {
    await clearFolderRecords();
    await clearFileHandleRecords();
    setFolders([]);
    setAccessMessage({
      type: "info",
      text: "All saved folder permissions have been cleared.",
    });
  }, []);

  const resolveVideoFile = useCallback(
    async (ref: {
      videoId: string;
      name: string;
      folderId?: string;
      relativePath?: string;
      file?: File;
      handle?: FileSystemFileHandle;
    }): Promise<
      | { ok: true; file: File; handle?: FileSystemFileHandle }
      | { ok: false; reason: "needs-permission" | "missing"; folderId?: string }
    > => {
      if (ref.file) {
        return { ok: true, file: ref.file, handle: ref.handle };
      }

      const inSession = sessionVideos.find((v) => v.id === ref.videoId);
      if (inSession?.file) {
        return { ok: true, file: inSession.file, handle: inSession.handle };
      }

      const handleToCheck =
        ref.handle ??
        inSession?.handle ??
        (await loadFileHandleRecord(ref.videoId))?.handle;

      if (handleToCheck) {
        const perm = await queryHandlePermission(handleToCheck, "read");
        if (perm === "granted") {
          try {
            const file = await handleToCheck.getFile();
            return { ok: true, file, handle: handleToCheck };
          } catch {
            // Fall through to folder lookup
          }
        } else {
          const requested = await requestHandlePermission(handleToCheck, "read");
          if (requested === "granted") {
            try {
              const file = await handleToCheck.getFile();
              return { ok: true, file, handle: handleToCheck };
            } catch {
              // Fall through
            }
          }
          return {
            ok: false,
            reason: "needs-permission",
            folderId: ref.folderId,
          };
        }
      }

      if (ref.folderId && ref.relativePath) {
        const folder = folders.find((f) => f.id === ref.folderId);
        if (folder?.handle) {
          let perm = await queryHandlePermission(folder.handle, "read");
          if (perm !== "granted") {
            perm = await requestHandlePermission(folder.handle, "read");
            setFolders((prev) =>
              prev.map((f) =>
                f.id === folder.id ? { ...f, permission: perm } : f
              )
            );
          }
          if (perm !== "granted") {
            return {
              ok: false,
              reason: "needs-permission",
              folderId: folder.id,
            };
          }
          const resolvedHandle = await resolveFileHandleInFolder(
            folder.handle,
            ref.relativePath
          );
          if (resolvedHandle) {
            try {
              const file = await resolvedHandle.getFile();
              return { ok: true, file, handle: resolvedHandle };
            } catch {
              return { ok: false, reason: "missing", folderId: folder.id };
            }
          }
        }
      }

      return { ok: false, reason: "missing", folderId: ref.folderId };
    },
    [folders, sessionVideos]
  );

  return {
    folders,
    sessionVideos,
    loadingFolders,
    accessMessage,
    setAccessMessage,
    fsApiSupported,
    openVideos,
    chooseFolder,
    registerDroppedFolder,
    reconnectFolder,
    forgetFolder,
    forgetAllFolders,
    addVideoItemsToSession,
    persistFileHandleIfAvailable,
    resolveVideoFile,
    refreshSavedFolders,
  };
}
