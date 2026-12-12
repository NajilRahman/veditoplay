export type RepeatMode = "off" | "one" | "all";

export interface PlaylistItem {
  id: string;
  videoId: string;
  name: string;
  extension: string;
  size: number;
  duration?: number;
  folderId?: string;
  relativePath?: string;
  thumbnailDataUrl?: string;
  addedAt: number;
  hasHandle: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  items: PlaylistItem[];
}
