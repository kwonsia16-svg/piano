/**
 * Domain types for the piano sheet-music manager.
 * These mirror the Google Sheets schema documented in the project plan
 * (spreadsheet tabs: Categories, Songs, SheetPages, Settings).
 */

/** Practice-progress stage. "연습1" ~ "연습10" are represented as `연습{n}`. */
export type StatusValue = string;

/** Independent subjective tags — a song can carry more than one. */
export type RatingValue = "쉬움" | "어려움" | "힘듦" | "좋음";

export const DEFAULT_STATUS_OPTIONS: StatusValue[] = [
  "배움",
  ...Array.from({ length: 10 }, (_, i) => `연습${i + 1}`),
  "마스터",
  "위시리스트",
];

export const DEFAULT_RATING_OPTIONS: RatingValue[] = [
  "쉬움",
  "어려움",
  "힘듦",
  "좋음",
];

export type ViewMode = "list" | "icon-sm" | "icon-md" | "icon-lg";

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Song {
  id: string;
  title: string;
  categoryId: string;
  icon: string;
  status: StatusValue;
  /** Stored as a comma-joined string in the sheet; parsed to an array in the app. */
  ratings: RatingValue[];
  composer: string;
  notes: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SheetPage {
  id: string;
  songId: string;
  pageOrder: number;
  driveFileId: string;
  /** App-internal path, e.g. `/api/images/{driveFileId}` — never a raw Google URL. */
  driveViewUrl: string;
  width: number;
  height: number;
  createdAt: string;
}

export interface AppSettings {
  statusOptions: StatusValue[];
  ratingOptions: RatingValue[];
  driveRootFolderId: string;
  appVersion: string;
  lastBackupAt: string;
}

/** A Song joined with its pages, for convenience in UI components. */
export interface SongWithPages extends Song {
  pages: SheetPage[];
}
