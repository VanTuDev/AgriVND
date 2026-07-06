"use client";

import { crops, type CropType } from "@/lib/mock-data";

export function CropPicker({
  onSelect,
}: {
  onSelect: (crop: CropType) => void;
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-center text-2xl font-bold text-primary">
        Cây của bác là cây gì?
      </h1>
      <div className="space-y-3">
        {crops.map((crop) => (
          <button
            key={crop.id}
            onClick={() => onSelect(crop.id)}
            className="flex w-full items-center gap-4 rounded-2xl border-2 border-border bg-card p-4 text-left shadow-sm transition-colors active:border-primary active:bg-secondary"
          >
            <span className="text-5xl" aria-hidden>
              {crop.emoji}
            </span>
            <span>
              <span className="block text-xl font-bold">{crop.name}</span>
              <span className="block text-sm text-muted-foreground">
                {crop.description}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
