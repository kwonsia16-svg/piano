import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDriveFileStream } from "@/lib/google/drive";

// googleapis needs Node's stream APIs — cannot run on the Edge runtime.
export const runtime = "nodejs";

/**
 * Authenticated Drive image proxy (plan doc section 5). Drive files stay
 * private; this route is the only thing that ever calls Drive with real
 * credentials. Content never changes after upload, so the response is
 * cached forever on the client/CDN.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ fileId: string }> },
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { fileId } = await params;
  if (!fileId) {
    return NextResponse.json({ error: "fileId is required" }, { status: 400 });
  }

  try {
    const { stream, contentType } = await getDriveFileStream(fileId);
    return new NextResponse(stream as unknown as ReadableStream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error(`[api/images/${fileId}]`, err);
    return NextResponse.json(
      { error: "이미지를 불러오지 못했습니다." },
      { status: 502 },
    );
  }
}
