import { cn } from "@/lib/utils";

export function ConfidenceBar({ value }: { value: number }) {
  const percent = Math.round(value * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Độ tin cậy</span>
        <span className="font-bold">{percent}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            percent >= 70 ? "bg-primary" : "bg-accent"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
