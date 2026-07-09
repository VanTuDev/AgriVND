"use client";

import {
  ChartLineUp,
  Drop,
  Package,
  Pill,
  Plant,
  SunDim,
  TestTube,
  TShirt,
  type Icon,
} from "@phosphor-icons/react";

import type { ItemIconName } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const registry: Record<ItemIconName, Icon> = {
  pill: Pill,
  drop: Drop,
  "test-tube": TestTube,
  package: Package,
  plant: Plant,
  chart: ChartLineUp,
  hat: SunDim,
  shirt: TShirt,
};

/** Ô icon tròn màu dịu — thay cho emoji ở shop/rewards/admin. */
export function ItemIcon({
  name,
  className,
}: {
  name: ItemIconName;
  className?: string;
}) {
  const IconComponent = registry[name];
  return (
    <span
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary",
        className
      )}
    >
      <IconComponent weight="duotone" className="size-8" />
    </span>
  );
}
