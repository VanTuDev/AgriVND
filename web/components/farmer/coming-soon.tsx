export function ComingSoon({
  title,
  phase,
}: {
  title: string;
  phase: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 pt-16 text-center">
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      <p className="text-muted-foreground">Tính năng sẽ có ở {phase}.</p>
    </div>
  );
}
