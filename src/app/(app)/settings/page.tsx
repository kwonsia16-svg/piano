import { auth, signOut } from "@/auth";
import { getGoogleTokenUpdatedAt } from "@/lib/kv";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const session = await auth();

  let tokenUpdatedAt: string | null = null;
  let kvError: string | null = null;
  try {
    tokenUpdatedAt = await getGoogleTokenUpdatedAt();
  } catch (err) {
    kvError = err instanceof Error ? err.message : String(err);
  }

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-lg font-semibold">설정</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">계정</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>{session?.user?.email}</p>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <Button type="submit" variant="outline" size="sm">
              로그아웃
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Google 연결 상태</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          {kvError
            ? kvError
            : tokenUpdatedAt
              ? `마지막 인증: ${new Date(tokenUpdatedAt).toLocaleString("ko-KR")}`
              : "아직 Drive/Sheets 접근 권한이 저장되지 않았습니다. 로그아웃 후 다시 로그인해주세요."}
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        상태/평가 라벨 관리, 백업 기능은 다음 단계에서 추가됩니다.
      </p>
    </div>
  );
}
