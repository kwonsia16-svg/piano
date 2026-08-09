import Link from "next/link";
import { notFound } from "next/navigation";
import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { SongCard } from "@/components/song-card";
import { DEFAULT_CATEGORY_ICON } from "@/lib/emoji-presets";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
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

  const { categories, songs, pages } = data;
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();

  const songsInCategory = songs
    .filter((s) => s.categoryId === id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const pageCountBySong = new Map<string, number>();
  for (const p of pages) {
    pageCountBySong.set(p.songId, (pageCountBySong.get(p.songId) ?? 0) + 1);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/categories" className="text-sm text-muted-foreground hover:underline">
          ← 카테고리
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-2xl" aria-hidden>
          {category.icon || DEFAULT_CATEGORY_ICON}
        </span>
        <h1 className="text-lg font-semibold">{category.name}</h1>
        <span className="text-sm text-muted-foreground">{songsInCategory.length}곡</span>
      </div>

      {songsInCategory.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-foreground">
          이 카테고리에 아직 곡이 없습니다.
        </p>
      ) : (
        <div className="grid gap-2">
          {songsInCategory.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              category={category}
              pageCount={pageCountBySong.get(song.id) ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
