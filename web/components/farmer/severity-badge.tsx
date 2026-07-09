import type { Severity } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const config: Record<Severity, { label: string; className: string }> = {
  LOW: { label: "Nhẹ", className: "bg-primary-container text-on-primary-container" },
  MEDIUM: { label: "Trung bình", className: "bg-tertiary-container text-white" },
  HIGH: { label: "Nặng", className: "bg-error-container text-on-error-container" },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className } = config[severity];
  return (
    <span
      className={cn(
        "font-label-lg text-label-lg inline-block rounded-lg px-3 py-0.5",
        className
      )}
    >
      Mức độ: {label}
    </span>
  );
}
