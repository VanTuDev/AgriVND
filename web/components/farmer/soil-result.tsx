"use client";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { TtsButton } from "@/components/farmer/tts-button";
import type { SoilResult } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function phLabel(ph: number): { text: string; className: string } {
  if (ph < 5.5) return { text: "Chua", className: "text-error" };
  if (ph <= 7) return { text: "Tốt", className: "text-primary" };
  return { text: "Kiềm", className: "text-tertiary" };
}

function NutrientRow({
  name,
  value,
  max,
}: {
  name: string;
  value: number;
  max: number;
}) {
  const percent = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between font-body-md text-body-md">
        <span className="text-on-surface-variant">{name}</span>
        <span className="font-bold text-on-surface">{value} mg/kg</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-surface-variant">
        <div
          className={cn(
            "h-full rounded-full",
            percent < 40 ? "bg-tertiary" : "bg-primary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function SoilResultView({
  result,
  onRetest,
}: {
  result: SoilResult;
  onRetest: () => void;
}) {
  const ph = phLabel(result.ph);
  const ttsText = `Kết quả phân tích đất: độ pH ${result.ph}, đất ${ph.text}. ${result.recommendation}`;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-md text-center shadow-sm">
        <p className="font-body-md text-body-md text-on-surface-variant">Độ pH của đất</p>
        <p className={cn("font-headline-lg text-headline-lg", ph.className)}>{result.ph}</p>
        <p className={cn("font-headline-md-mobile text-headline-md-mobile", ph.className)}>
          Đất {ph.text}
        </p>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-sm">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary-fixed">
            <MaterialIcon name="eco" className="text-primary" />
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Dinh dưỡng (NPK)
          </h3>
        </div>
        <div className="space-y-4">
          <NutrientRow name="Đạm (N)" value={result.nitrogen} max={100} />
          <NutrientRow name="Lân (P)" value={result.phosphorus} max={100} />
          <NutrientRow name="Kali (K)" value={result.potassium} max={150} />
        </div>
      </div>

      <div className="rounded-xl border border-l-4 border-outline-variant border-l-primary bg-surface-container-lowest p-md shadow-sm">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-surface-container">
            <MaterialIcon name="lightbulb" className="text-primary" />
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Đề xuất cải tạo
          </h3>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          {result.recommendation}
        </p>
      </div>

      <TtsButton text={ttsText} />

      <Button
        variant="outline"
        size="lg"
        className="h-14 w-full rounded-xl border-2 border-outline-variant text-body-lg"
        onClick={onRetest}
      >
        <MaterialIcon name="refresh" className="mr-2" /> Thử mẫu đất khác
      </Button>
    </div>
  );
}
