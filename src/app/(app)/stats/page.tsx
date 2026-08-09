import { readAllData } from "@/lib/google/sheets";
import { SetupNeeded } from "@/components/setup-needed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

/** Phase 1 placeholder: raw counts only. Recharts breakdowns land in Phase 6. */
export default async function StatsPage() {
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
  const wishlistCount = songs.filter((s) => s.status === "위시리스트").length;

  const stats = [
    { label: "총 곡 수", value: songs.length },
    { label: "카테고리 수", value: categories.length },
    { label: "총 페이지 수", value: pages.length },
    { label: "위시리스트", value: wishlistCount },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">통계</h1>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {s.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">{s.value}</CardContent>
          </Card>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        카테고리/상태/평가별 차트는 다음 단계(Phase 6)에서 추가됩니다.
      </p>
    </div>
  );
}
