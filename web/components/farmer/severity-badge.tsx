import type { Severity } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const config: Record<Severity, { label: string; className: string; dot: string }> = {
  LOW: {
    label: "Nhẹ",
    className: "bg-primary-container text-on-primary-container",
    dot: "bg-primary-fixed",
  },
  MEDIUM: {
    label: "Trung bình",
    className: "bg-tertiary-container text-white",
    dot: "bg-tertiary-fixed",
  },
  HIGH: {
    label: "Nặng",
    className: "bg-error-container text-on-error-container",
    dot: "bg-error",
  },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, className, dot } = config[severity];
  return (
    <span
      className={cn(
        "font-label-lg text-label-lg inline-flex items-center gap-1.5 rounded-full px-3 py-1",
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} />
      Mức độ: {label}
    </span>
  );
}
