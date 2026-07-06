export function AdminComingSoon({
  title,
  phase,
}: {
  title: string;
  phase: string;
}) {
  return (
    <div>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Tính năng sẽ có ở {phase}.
      </p>
    </div>
  );
}
