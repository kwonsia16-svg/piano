import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_SONG_ICON } from "@/lib/emoji-presets";
import type { Category, Song } from "@/lib/types";

/**
 * List-row rendering of a Song. Icon-grid variants (sm/md/lg) land in
 * Phase 5 alongside the view-mode toggle — this is the Phase 1/2 baseline.
 */
export function SongCard({
  song,
  category,
  pageCount,
}: {
  song: Song;
  category?: Category;
  pageCount: number;
}) {
  return (
    <Link
      href={`/songs/${song.id}`}
      className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-secondary/50"
    >
      <span className="text-2xl" aria-hidden>
        {song.icon || DEFAULT_SONG_ICON}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{song.title}</span>
          {pageCount === 0 && (
            <Badge variant="outline" className="shrink-0">
              위시리스트
            </Badge>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {category && <span>{category.icon} {category.name}</span>}
          {song.status && <Badge variant="secondary">{song.status}</Badge>}
          {song.ratings.map((r) => (
            <Badge key={r} variant="outline">
              {r}
            </Badge>
          ))}
          {pageCount > 0 && <span>{pageCount}쪽</span>}
        </div>
      </div>
    </Link>
  );
}
