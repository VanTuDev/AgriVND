import { cn } from "@/lib/utils";

/** Chỉ báo bước "Bước 1/2" — giúp người dùng biết mình đang ở đâu. */
export function StepIndicator({
  current,
  total,
  labels,
}: {
  current: number;
  total: number;
  labels: string[];
}) {
  return (
    <div className="mb-5 space-y-2">
      <div className="flex gap-2">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full",
              i < current ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
      <p className="text-center text-sm font-semibold text-muted-foreground">
        Bước {current}/{total}: {labels[current - 1]}
      </p>
    </div>
  );
}
