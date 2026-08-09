import Link from "next/link";
import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { DEFAULT_CATEGORY_ICON } from "@/lib/emoji-presets";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  let data: Awaited<ReturnType<typeof readAllData>> | null = null;
  let error: string | null = null;
  try {
    data = await readAllData();
  } catch (err) {
    error = err instanceof Error ? err.message : String(err);
  }

  if (error) return <SetupNeeded message={error} />;
  if (!data) return null;

  const { categories, songs } = data;
  const countByCategory = new Map<string, number>();
  for (const s of songs) {
    countByCategory.set(s.categoryId, (countByCategory.get(s.categoryId) ?? 0) + 1);
  }
  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">카테고리</h1>
        <span className="text-sm text-muted-foreground">
          {categories.length}개 (생성/수정/삭제는 다음 단계에서 연결됩니다)
        </span>
      </div>

      {sorted.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-foreground">
          아직 카테고리가 없습니다.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {sorted.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.id}`}
              className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-secondary/50"
            >
              <span className="text-2xl" aria-hidden>
                {cat.icon || DEFAULT_CATEGORY_ICON}
              </span>
              <div>
                <div className="font-medium">{cat.name}</div>
                <div className="text-xs text-muted-foreground">
                  {countByCategory.get(cat.id) ?? 0}곡
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
