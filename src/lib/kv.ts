import { Redis } from "@upstash/redis";
import { getServerEnv } from "@/lib/env";
import {
  KV_GOOGLE_REFRESH_TOKEN_KEY,
  KV_GOOGLE_TOKEN_UPDATED_AT_KEY,
} from "@/lib/constants";

let client: Redis | null = null;

function getRedis(): Redis {
  if (client) return client;
  const env = getServerEnv();
  client = new Redis({
    url: env.KV_REST_API_URL,
    token: env.KV_REST_API_TOKEN,
  });
  return client;
}

/** Persists the Google OAuth refresh token so serverless invocations can use
 * Drive/Sheets APIs independent of an active browser session. */
export async function saveGoogleRefreshToken(token: string): Promise<void> {
  const redis = getRedis();
  await redis.set(KV_GOOGLE_REFRESH_TOKEN_KEY, token);
  await redis.set(KV_GOOGLE_TOKEN_UPDATED_AT_KEY, new Date().toISOString());
}

export async function getGoogleRefreshToken(): Promise<string | null> {
  const redis = getRedis();
  const token = await redis.get<string>(KV_GOOGLE_REFRESH_TOKEN_KEY);
  return token ?? null;
}

export async function getGoogleTokenUpdatedAt(): Promise<string | null> {
  const redis = getRedis();
  const value = await redis.get<string>(KV_GOOGLE_TOKEN_UPDATED_AT_KEY);
  return value ?? null;
}
