import { z } from "zod";

/**
 * Server-only environment variables. Validated lazily (not at import time)
 * so that pages which don't touch Google APIs can still render before
 * Phase 0's Google Cloud setup is complete.
 */
const serverEnvSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is missing"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is missing"),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is missing"),
  ALLOWED_GOOGLE_EMAIL: z
    .string()
    .email("ALLOWED_GOOGLE_EMAIL must be a valid email"),
  GOOGLE_SHEET_ID: z.string().min(1, "GOOGLE_SHEET_ID is missing"),
  GOOGLE_DRIVE_ROOT_FOLDER_ID: z
    .string()
    .min(1, "GOOGLE_DRIVE_ROOT_FOLDER_ID is missing"),
  KV_REST_API_URL: z.string().url("KV_REST_API_URL is missing/invalid"),
  KV_REST_API_TOKEN: z.string().min(1, "KV_REST_API_TOKEN is missing"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

/** Throws a descriptive error the first time a required env var is missing. */
export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.message).join("; ");
    throw new Error(
      `환경 변수 설정이 완료되지 않았습니다: ${missing}. .env.local.example을 참고해 .env.local을 채워주세요.`,
    );
  }
  cached = parsed.data;
  return cached;
}
