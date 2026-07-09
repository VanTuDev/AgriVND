"use client";

import { MaterialIcon } from "@/components/ui/material-icon";
import { CropIcon } from "@/components/farmer/crop-icons";
import { crops, type CropType } from "@/lib/mock-data";

const cropStyles: Record<CropType, { bg: string; fg: string }> = {
  RICE: { bg: "bg-primary-fixed", fg: "text-on-primary-fixed" },
  COFFEE: { bg: "bg-secondary-fixed", fg: "text-on-secondary-fixed" },
  DURIAN: { bg: "bg-tertiary-fixed", fg: "text-on-tertiary-fixed" },
};

export function CropPicker({
  onSelect,
}: {
  onSelect: (crop: CropType) => void;
}) {
  return (
    <div className="space-y-4">
      {crops.map((crop) => {
        const style = cropStyles[crop.id];
        return (
          <button
            key={crop.id}
            onClick={() => onSelect(crop.id)}
            className="group flex w-full items-center gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 text-left transition-all duration-150 hover:border-primary hover:bg-surface-bright active:scale-[0.98]"
          >
            <span
              className={`flex size-16 shrink-0 items-center justify-center rounded-lg ${style.bg}`}
            >
              <CropIcon crop={crop.id} className={`size-9 ${style.fg}`} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="font-headline-md-mobile text-headline-md-mobile mb-1 block text-primary">
                {crop.name}
              </span>
              <span className="font-body-md text-body-md block truncate text-on-surface-variant">
                {crop.description}
              </span>
            </span>
            <MaterialIcon
              name="chevron_right"
              className="shrink-0 text-outline-variant transition-colors group-hover:text-primary"
            />
          </button>
        );
      })}
    </div>
  );
}
