import { Readable } from "node:stream";
import { getDriveClient, withRetry } from "@/lib/google/client";
import { getServerEnv } from "@/lib/env";

/** Uploads one already-resized image buffer to the app's Drive root folder.
 * Files are kept private (owner-only) — see /api/images/[fileId] for the
 * authenticated proxy that serves them to the browser. */
export async function uploadImageToDrive(input: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ fileId: string }> {
  const env = getServerEnv();
  const drive = await getDriveClient();
  const res = await withRetry(() =>
    drive.files.create({
      requestBody: {
        name: input.filename,
        parents: [env.GOOGLE_DRIVE_ROOT_FOLDER_ID],
      },
      media: {
        mimeType: input.mimeType,
        body: Readable.from(input.buffer),
      },
      fields: "id",
    }),
  );
  const fileId = res.data.id;
  if (!fileId) throw new Error("Drive 업로드에 실패했습니다 (파일 ID 없음).");
  return { fileId };
}

export async function deleteFileFromDrive(fileId: string): Promise<void> {
  const drive = await getDriveClient();
  await withRetry(() => drive.files.delete({ fileId }));
}

/** Streams a Drive file's bytes + content-type, for the image proxy route. */
export async function getDriveFileStream(fileId: string): Promise<{
  stream: NodeJS.ReadableStream;
  contentType: string;
}> {
  const drive = await getDriveClient();
  const metaRes = await withRetry(() =>
    drive.files.get({ fileId, fields: "mimeType" }),
  );
  const mediaRes = await withRetry(() =>
    drive.files.get(
      { fileId, alt: "media" },
      { responseType: "stream" },
    ),
  );
  return {
    stream: mediaRes.data as unknown as NodeJS.ReadableStream,
    contentType: metaRes.data.mimeType ?? "application/octet-stream",
  };
}
