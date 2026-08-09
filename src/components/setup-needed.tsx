export function SetupNeeded({ message }: { message: string }) {
  return (
    <div className="mx-auto mt-12 max-w-lg space-y-3 rounded-xl border border-dashed p-6 text-center">
      <div className="text-3xl" aria-hidden>
        🔧
      </div>
      <h2 className="font-semibold">설정이 필요합니다</h2>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
