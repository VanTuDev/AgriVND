import { cn } from "@/lib/utils";

const accentStyles = {
  primary: "bg-primary-container text-on-primary-container",
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary: "bg-tertiary-container text-on-tertiary-container",
} as const;

export function StatTile({
  label,
  value,
  sub,
  accent = "primary",
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: keyof typeof accentStyles;
  icon?: string;
}) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-label-lg uppercase text-on-surface-variant">{label}</p>
        {icon && (
          <span
            className={cn(
              "material-symbols-outlined flex size-8 shrink-0 items-center justify-center rounded-full text-[18px]",
              accentStyles[accent]
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 text-headline-lg text-on-surface">{value}</p>
      {sub && <p className="mt-1 text-sm text-on-surface-variant">{sub}</p>}
    </div>
  );
}
