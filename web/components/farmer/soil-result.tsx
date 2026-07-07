"use client";

import { ArrowsClockwise, Lightbulb, Plant, WifiSlash } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TtsButton } from "@/components/farmer/tts-button";
import type { SoilResult } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

function phLabel(ph: number): { text: string; className: string } {
  if (ph < 5.5) return { text: "Chua", className: "text-destructive" };
  if (ph <= 7) return { text: "Tốt", className: "text-primary" };
  return { text: "Kiềm", className: "text-accent" };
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
      <div className="flex justify-between text-sm">
        <span>{name}</span>
        <span className="font-bold">{value} mg/kg</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full",
            percent < 40 ? "bg-accent" : "bg-primary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function SoilResultView({
  result,
  offlineMock,
  onRetest,
}: {
  result: SoilResult;
  offlineMock: boolean;
  onRetest: () => void;
}) {
  const ph = phLabel(result.ph);
  const ttsText = `Kết quả phân tích đất: độ pH ${result.ph}, đất ${ph.text}. ${result.recommendation}`;

  return (
    <div className="space-y-4">
      {offlineMock && (
        <p className="flex items-center gap-2 rounded-xl bg-accent/10 p-3 text-sm text-accent">
          <WifiSlash weight="bold" className="size-5 shrink-0" />
          Kết quả minh họa (chưa kết nối máy chủ AI).
        </p>
      )}

      <Card className="rounded-2xl text-center">
        <CardHeader className="pb-0">
          <CardTitle className="text-lg text-muted-foreground">
            Độ pH của đất
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-2">
          <p className={cn("text-6xl font-bold", ph.className)}>{result.ph}</p>
          <p className={cn("text-xl font-semibold", ph.className)}>
            Đất {ph.text}
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plant weight="duotone" className="size-5 text-primary" />
            Dinh dưỡng (NPK)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <NutrientRow name="Đạm (N)" value={result.nitrogen} max={100} />
          <NutrientRow name="Lân (P)" value={result.phosphorus} max={100} />
          <NutrientRow name="Kali (K)" value={result.potassium} max={150} />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-primary/40">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg text-primary">
            <Lightbulb weight="duotone" className="size-5" />
            Đề xuất cải tạo
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base leading-relaxed">
          {result.recommendation}
        </CardContent>
      </Card>

      <TtsButton text={ttsText} />

      <Button
        variant="outline"
        size="lg"
        className="h-14 w-full rounded-2xl text-lg"
        onClick={onRetest}
      >
        <ArrowsClockwise weight="bold" className="mr-2 !size-5" /> Thử mẫu đất khác
      </Button>
    </div>
  );
}
