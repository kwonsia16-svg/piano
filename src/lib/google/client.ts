import { google } from "googleapis";
import { getServerEnv } from "@/lib/env";
import { getGoogleRefreshToken } from "@/lib/kv";

/**
 * Builds an OAuth2Client authenticated with the single app-owner's refresh
 * token (stored in KV at first sign-in, see src/auth.ts). Every server-side
 * call to Sheets/Drive should go through this — never construct a client
 * with any other credentials.
 */
export async function getGoogleAuthClient() {
  const env = getServerEnv();
  const refreshToken = await getGoogleRefreshToken();
  if (!refreshToken) {
    throw new Error(
      "Google refresh token이 없습니다. /login에서 다시 로그인해 Google Drive/Sheets 접근을 재승인해주세요.",
    );
  }

  const oauth2Client = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
  );
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  return oauth2Client;
}

export async function getSheetsClient() {
  const auth = await getGoogleAuthClient();
  return google.sheets({ version: "v4", auth });
}

export async function getDriveClient() {
  const auth = await getGoogleAuthClient();
  return google.drive({ version: "v3", auth });
}

/**
 * Wraps a googleapis call with retry+backoff on 429/5xx, since Sheets/Drive
 * quotas are per-minute and transient blips shouldn't surface as user errors.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  { retries = 3, baseDelayMs = 500 }: { retries?: number; baseDelayMs?: number } = {},
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { code?: number; response?: { status?: number } })
        ?.response?.status ?? (err as { code?: number })?.code;
      const retryable = status === 429 || (typeof status === "number" && status >= 500);
      if (!retryable || attempt === retries) throw err;
      const jitter = Math.random() * 200;
      await new Promise((r) => setTimeout(r, baseDelayMs * 2 ** attempt + jitter));
    }
  }
  throw lastError;
}
