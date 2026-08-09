import Link from "next/link";
import { notFound } from "next/navigation";
import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

/**
 * Fullscreen viewer — Phase 1 placeholder (plain scroll, no swipe/page-mode
 * yet). Embla-based single/spread + orientation + swipe lands in Phase 4.
 */
export default async function ViewerPage({
  params,
}: {
  params: Promise<{ songId: string }>;
}) {
  const { songId } = await params;

  let data: Awaited<ReturnType<typeof readAllData>> | null = null;
  let error: string | null = null;
  try {
    data = await readAllData();
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
  }

  if (error) return <SetupNeeded message={error} />;
  if (!data) return null;

  const { songs, pages } = data;
  const song = songs.find((s) => s.id === songId);
  if (!song) notFound();

  const songPages = pages
    .filter((p) => p.songId === songId)
    .sort((a, b) => a.pageOrder - b.pageOrder);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      <div className="flex items-center justify-between p-3">
        <span className="truncate text-sm text-white/80">{song.title}</span>
        <Button asChild size="sm" variant="secondary">
          <Link href={`/songs/${song.id}`}>닫기</Link>
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {songPages.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.id}
            src={p.driveViewUrl}
            alt={`${song.title} 페이지 ${i + 1}`}
            className="mx-auto w-full max-w-3xl"
          />
        ))}
      </div>
    </div>
  );
}
