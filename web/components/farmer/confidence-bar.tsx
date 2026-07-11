import { cn } from "@/lib/utils";

export function ConfidenceBar({ value }: { value: number }) {
  const percent = Math.round(value * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-body-md text-body-md text-on-surface-variant">
          Độ tin cậy
        </span>
        <span className="font-headline-md-mobile text-headline-md-mobile text-on-surface">
          {percent}%
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-surface-variant shadow-[inset_0_1px_2px_rgba(17,29,35,0.12)]">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            percent >= 70 ? "bg-primary" : "bg-tertiary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
