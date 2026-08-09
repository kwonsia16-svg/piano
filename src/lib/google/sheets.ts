import { nanoid } from "nanoid";
import { getSheetsClient, withRetry } from "@/lib/google/client";
import { getServerEnv } from "@/lib/env";
import { SHEET_COLUMNS, SHEET_RANGES, SHEET_TABS } from "@/lib/constants";
import type {
  AppSettings,
  Category,
  RatingValue,
  SheetPage,
  Song,
} from "@/lib/types";
import { DEFAULT_RATING_OPTIONS, DEFAULT_STATUS_OPTIONS } from "@/lib/types";

type RawRow = (string | number | undefined)[];

function rowsToRecords(header: string[], rows: RawRow[]): Record<string, string>[] {
  return rows.map((row) => {
    const record: Record<string, string> = {};
    header.forEach((col, i) => {
      record[col] = row[i] != null ? String(row[i]) : "";
    });
    return record;
  });
}

function toCategory(r: Record<string, string>): Category {
  return {
    id: r.id,
    name: r.name,
    icon: r.icon,
    sortOrder: Number(r.sortOrder) || 0,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function toSong(r: Record<string, string>): Song {
  return {
    id: r.id,
    title: r.title,
    categoryId: r.categoryId,
    icon: r.icon,
    status: r.status,
    ratings: r.ratings
      ? (r.ratings.split(",").filter(Boolean) as RatingValue[])
      : [],
    composer: r.composer,
    notes: r.notes,
    sortOrder: Number(r.sortOrder) || 0,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function toPage(r: Record<string, string>): SheetPage {
  return {
    id: r.id,
    songId: r.songId,
    pageOrder: Number(r.pageOrder) || 0,
    driveFileId: r.driveFileId,
    driveViewUrl: r.driveViewUrl,
    width: Number(r.width) || 0,
    height: Number(r.height) || 0,
    createdAt: r.createdAt,
  };
}

function nowIso() {
  return new Date().toISOString();
}

/**
 * One HTTP call reads Categories + Songs + SheetPages together — see plan
 * doc section 11 (rate-limit strategy): never issue 3 separate reads.
 */
export async function readAllData(): Promise<{
  categories: Category[];
  songs: Song[];
  pages: SheetPage[];
}> {
  const env = getServerEnv();
  const sheets = await getSheetsClient();
  const res = await withRetry(() =>
    sheets.spreadsheets.values.batchGet({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      ranges: [SHEET_RANGES.categories, SHEET_RANGES.songs, SHEET_RANGES.pages],
    }),
  );

  const [catRange, songRange, pageRange] = res.data.valueRanges ?? [];
  const catRows = (catRange?.values ?? []).slice(1) as RawRow[];
  const songRows = (songRange?.values ?? []).slice(1) as RawRow[];
  const pageRows = (pageRange?.values ?? []).slice(1) as RawRow[];

  const categories = rowsToRecords([...SHEET_COLUMNS.categories], catRows).map(toCategory);
  const songs = rowsToRecords([...SHEET_COLUMNS.songs], songRows).map(toSong);
  const pages = rowsToRecords([...SHEET_COLUMNS.pages], pageRows)
    .map(toPage)
    .sort((a, b) => a.pageOrder - b.pageOrder);

  return { categories, songs, pages };
}

export async function readSettings(): Promise<AppSettings> {
  const env = getServerEnv();
  const sheets = await getSheetsClient();
  const res = await withRetry(() =>
    sheets.spreadsheets.values.get({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      range: SHEET_RANGES.settings,
    }),
  );
  const rows = (res.data.values ?? []) as RawRow[];
  const map = new Map(rows.map((r) => [String(r[0]), String(r[1] ?? "")]));

  return {
    statusOptions: map.get("statusOptions")?.split(",").filter(Boolean) ?? DEFAULT_STATUS_OPTIONS,
    ratingOptions:
      (map.get("ratingOptions")?.split(",").filter(Boolean) as RatingValue[]) ??
      DEFAULT_RATING_OPTIONS,
    driveRootFolderId: map.get("driveRootFolderId") ?? "",
    appVersion: map.get("appVersion") ?? "",
    lastBackupAt: map.get("lastBackupAt") ?? "",
  };
}

/** Finds the 1-based sheet row number (header = row 1) for a given tab+id, or null. */
async function findRowNumber(
  tab: keyof typeof SHEET_TABS,
  id: string,
): Promise<number | null> {
  const env = getServerEnv();
  const sheets = await getSheetsClient();
  const res = await withRetry(() =>
    sheets.spreadsheets.values.get({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      range: `${SHEET_TABS[tab]}!A:A`,
    }),
  );
  const ids = (res.data.values ?? []).map((r) => String(r[0] ?? ""));
  const index = ids.indexOf(id);
  return index === -1 ? null : index + 1; // 1-based row number
}

async function getSheetIdByTitle(title: string): Promise<number> {
  const env = getServerEnv();
  const sheets = await getSheetsClient();
  const res = await withRetry(() =>
    sheets.spreadsheets.get({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      fields: "sheets.properties",
    }),
  );
  const match = res.data.sheets?.find((s) => s.properties?.title === title);
  if (match?.properties?.sheetId == null) {
    throw new Error(`시트 탭을 찾을 수 없습니다: ${title}`);
  }
  return match.properties.sheetId;
}

async function appendRow(tab: keyof typeof SHEET_TABS, row: RawRow): Promise<void> {
  const env = getServerEnv();
  const sheets = await getSheetsClient();
  await withRetry(() =>
    sheets.spreadsheets.values.append({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      range: `${SHEET_TABS[tab]}!A:A`,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [row] },
    }),
  );
}

async function updateRow(
  tab: keyof typeof SHEET_TABS,
  id: string,
  row: RawRow,
): Promise<void> {
  const env = getServerEnv();
  const rowNumber = await findRowNumber(tab, id);
  if (rowNumber == null) throw new Error(`ID를 찾을 수 없습니다: ${id}`);
  const sheets = await getSheetsClient();
  const lastCol = String.fromCharCode(64 + row.length); // A..Z, fine for our column counts
  await withRetry(() =>
    sheets.spreadsheets.values.update({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      range: `${SHEET_TABS[tab]}!A${rowNumber}:${lastCol}${rowNumber}`,
      valueInputOption: "RAW",
      requestBody: { values: [row] },
    }),
  );
}

async function deleteRow(tab: keyof typeof SHEET_TABS, id: string): Promise<void> {
  const env = getServerEnv();
  const rowNumber = await findRowNumber(tab, id);
  if (rowNumber == null) return; // already gone
  const sheetId = await getSheetIdByTitle(SHEET_TABS[tab]);
  const sheets = await getSheetsClient();
  await withRetry(() =>
    sheets.spreadsheets.batchUpdate({
      spreadsheetId: env.GOOGLE_SHEET_ID,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: "ROWS",
                startIndex: rowNumber - 1,
                endIndex: rowNumber,
              },
            },
          },
        ],
      },
    }),
  );
}

// ---------- Categories ----------

export async function createCategory(input: {
  name: string;
  icon: string;
  sortOrder: number;
}): Promise<Category> {
  const category: Category = {
    id: `cat_${nanoid(8)}`,
    name: input.name,
    icon: input.icon,
    sortOrder: input.sortOrder,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await appendRow("categories", [
    category.id,
    category.name,
    category.icon,
    category.sortOrder,
    category.createdAt,
    category.updatedAt,
  ]);
  return category;
}

export async function updateCategory(
  id: string,
  patch: Partial<Pick<Category, "name" | "icon" | "sortOrder">>,
  existing: Category,
): Promise<Category> {
  const updated: Category = { ...existing, ...patch, updatedAt: nowIso() };
  await updateRow("categories", id, [
    updated.id,
    updated.name,
    updated.icon,
    updated.sortOrder,
    updated.createdAt,
    updated.updatedAt,
  ]);
  return updated;
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteRow("categories", id);
}

// ---------- Songs ----------

export async function createSong(input: {
  title: string;
  categoryId: string;
  icon: string;
  status: string;
  ratings: RatingValue[];
  composer?: string;
  notes?: string;
  sortOrder: number;
}): Promise<Song> {
  const song: Song = {
    id: `song_${nanoid(8)}`,
    title: input.title,
    categoryId: input.categoryId,
    icon: input.icon,
    status: input.status,
    ratings: input.ratings,
    composer: input.composer ?? "",
    notes: input.notes ?? "",
    sortOrder: input.sortOrder,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await appendRow("songs", [
    song.id,
    song.title,
    song.categoryId,
    song.icon,
    song.status,
    song.ratings.join(","),
    song.composer,
    song.notes,
    song.sortOrder,
    song.createdAt,
    song.updatedAt,
  ]);
  return song;
}

export async function updateSong(
  id: string,
  patch: Partial<
    Pick<
      Song,
      | "title"
      | "categoryId"
      | "icon"
      | "status"
      | "ratings"
      | "composer"
      | "notes"
      | "sortOrder"
    >
  >,
  existing: Song,
): Promise<Song> {
  const updated: Song = { ...existing, ...patch, updatedAt: nowIso() };
  await updateRow("songs", id, [
    updated.id,
    updated.title,
    updated.categoryId,
    updated.icon,
    updated.status,
    updated.ratings.join(","),
    updated.composer,
    updated.notes,
    updated.sortOrder,
    updated.createdAt,
    updated.updatedAt,
  ]);
  return updated;
}

export async function deleteSong(id: string): Promise<void> {
  await deleteRow("songs", id);
}

// ---------- SheetPages ----------

export async function appendPage(input: {
  songId: string;
  pageOrder: number;
  driveFileId: string;
  driveViewUrl: string;
  width: number;
  height: number;
}): Promise<SheetPage> {
  const page: SheetPage = {
    id: `page_${nanoid(8)}`,
    songId: input.songId,
    pageOrder: input.pageOrder,
    driveFileId: input.driveFileId,
    driveViewUrl: input.driveViewUrl,
    width: input.width,
    height: input.height,
    createdAt: nowIso(),
  };
  await appendRow("pages", [
    page.id,
    page.songId,
    page.pageOrder,
    page.driveFileId,
    page.driveViewUrl,
    page.width,
    page.height,
    page.createdAt,
  ]);
  return page;
}

export async function updatePageOrder(page: SheetPage, pageOrder: number): Promise<void> {
  await updateRow("pages", page.id, [
    page.id,
    page.songId,
    pageOrder,
    page.driveFileId,
    page.driveViewUrl,
    page.width,
    page.height,
    page.createdAt,
  ]);
}

export async function deletePage(id: string): Promise<void> {
  await deleteRow("pages", id);
}
