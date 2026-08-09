/** Google Sheets tab names and column layouts (see plan doc section 4). */
export const SHEET_TABS = {
  categories: "Categories",
  songs: "Songs",
  pages: "SheetPages",
  settings: "Settings",
} as const;

export const SHEET_COLUMNS = {
  categories: ["id", "name", "icon", "sortOrder", "createdAt", "updatedAt"],
  songs: [
    "id",
    "title",
    "categoryId",
    "icon",
    "status",
    "ratings",
    "composer",
    "notes",
    "sortOrder",
    "createdAt",
    "updatedAt",
  ],
  pages: [
    "id",
    "songId",
    "pageOrder",
    "driveFileId",
    "driveViewUrl",
    "width",
    "height",
    "createdAt",
  ],
} as const;

/** Full-range A1 notation for a batchGet of each tab (header row included). */
export const SHEET_RANGES = {
  categories: `${SHEET_TABS.categories}!A:F`,
  songs: `${SHEET_TABS.songs}!A:K`,
  pages: `${SHEET_TABS.pages}!A:H`,
  settings: `${SHEET_TABS.settings}!A:B`,
} as const;

/** Redis key holding the encrypted Google OAuth refresh token (see lib/google/client.ts). */
export const KV_GOOGLE_REFRESH_TOKEN_KEY = "google:refresh_token";
export const KV_GOOGLE_TOKEN_UPDATED_AT_KEY = "google:refresh_token:updatedAt";

export const GOOGLE_OAUTH_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/drive.file",
  "https://www.googleapis.com/auth/spreadsheets",
];
