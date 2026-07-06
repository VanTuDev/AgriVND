import type { Severity } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const config: Record<Severity, { label: string; className: string }> = {
  LOW: { label: "Nhẹ", className: "bg-primary/15 text-primary" },
  MEDIUM: { label: "Trung bình", className: "bg-accent/15 text-accent" },
  HIGH: { label: "Nặng", className: "bg-destructive/15 text-destructive" },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className } = config[severity];
  return (
    <span
      className={cn(
        "inline-block rounded-full px-4 py-1 text-base font-bold",
        className
      )}
    >
      Mức độ: {label}
    </span>
  );
}
