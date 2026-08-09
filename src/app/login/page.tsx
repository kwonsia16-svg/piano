import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-xl border p-8 text-center shadow-sm">
        <div className="text-4xl" aria-hidden>
          🎹
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">피아노 악보 관리</h1>
          <p className="text-sm text-muted-foreground">
            본인 Google 계정으로 로그인하면 개인 Drive/Sheets와 연동됩니다.
          </p>
        </div>
        <form
          action={async () => {
            "use server";
            await signIn("google");
          }}
          className="w-full"
        >
          <Button type="submit" className="w-full">
            Google로 로그인
          </Button>
        </form>
      </div>
    </main>
  );
}
