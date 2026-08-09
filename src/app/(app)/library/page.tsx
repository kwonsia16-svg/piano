import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { SongCard } from "@/components/song-card";

// Always reflects live Sheets data — never statically prerendered at build time.
export const dynamic = "force-dynamic";

export default async function LibraryPage() {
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
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const pageCountBySong = new Map<string, number>();
  for (const p of pages) {
    pageCountBySong.set(p.songId, (pageCountBySong.get(p.songId) ?? 0) + 1);
  }
  const sorted = [...songs].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">내 모든 악보</h1>
        <span className="text-sm text-muted-foreground">{songs.length}곡</span>
      </div>

      {sorted.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-foreground">
          아직 등록된 악보가 없습니다. (곡 추가 기능은 다음 단계에서 연결됩니다.)
        </p>
      ) : (
        <div className="grid gap-2">
          {sorted.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              category={categoryById.get(song.categoryId)}
              pageCount={pageCountBySong.get(song.id) ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
