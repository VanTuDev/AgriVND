"use client";

import { CaretRight } from "@phosphor-icons/react";

import { CropIcon } from "@/components/farmer/crop-icons";
import { crops, type CropType } from "@/lib/mock-data";

export function CropPicker({
  onSelect,
}: {
  onSelect: (crop: CropType) => void;
}) {
  return (
    <div className="space-y-3">
      {crops.map((crop) => (
        <button
          key={crop.id}
          onClick={() => onSelect(crop.id)}
          className="flex w-full items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 text-left shadow-sm transition-colors active:border-primary active:bg-secondary"
        >
          <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CropIcon crop={crop.id} className="size-11" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-bold">{crop.name}</span>
            <span className="block text-sm text-muted-foreground">
              {crop.description}
            </span>
          </span>
          <CaretRight weight="bold" className="size-6 shrink-0 text-muted-foreground" />
        </button>
      ))}
    </div>
  );
}
