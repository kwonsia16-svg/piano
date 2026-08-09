import Link from "next/link";
import { notFound } from "next/navigation";
import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_SONG_ICON } from "@/lib/emoji-presets";

export const dynamic = "force-dynamic";

export default async function SongDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let data: Awaited<ReturnType<typeof readAllData>> | null = null;
  let error: string | null = null;
  try {
    data = await readAllData();
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
  }

  if (error) return <SetupNeeded message={error} />;
  if (!data) return null;

  const { songs, categories, pages } = data;
  const song = songs.find((s) => s.id === id);
  if (!song) notFound();

  const category = categories.find((c) => c.id === song.categoryId);
  const songPages = pages
    .filter((p) => p.songId === id)
    .sort((a, b) => a.pageOrder - b.pageOrder);

  return (
    <div className="space-y-6">
      <Link href="/library" className="text-sm text-muted-foreground hover:underline">
        ← 전체 악보
      </Link>

      <div className="flex items-start gap-4">
        <span className="text-4xl" aria-hidden>
          {song.icon || DEFAULT_SONG_ICON}
        </span>
        <div className="flex-1 space-y-2">
          <h1 className="text-xl font-semibold">{song.title}</h1>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            {category && (
              <span className="text-muted-foreground">
                {category.icon} {category.name}
              </span>
            )}
            {song.status && <Badge variant="secondary">{song.status}</Badge>}
            {song.ratings.map((r) => (
              <Badge key={r} variant="outline">
                {r}
              </Badge>
            ))}
          </div>
          {song.composer && (
            <p className="text-sm text-muted-foreground">작곡: {song.composer}</p>
          )}
          {song.notes && <p className="text-sm">{song.notes}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">악보 페이지 ({songPages.length})</h2>
          {songPages.length > 0 && (
            <Button asChild size="sm">
              <Link href={`/viewer/${song.id}`}>전체화면으로 보기</Link>
            </Button>
          )}
        </div>
        {songPages.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            아직 업로드된 악보 이미지가 없습니다. (업로드 기능은 다음 단계에서 연결됩니다.)
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {songPages.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.id}
                src={p.driveViewUrl}
                alt={`${song.title} 페이지 ${i + 1}`}
                className="aspect-[3/4] w-full rounded-md border object-cover"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
