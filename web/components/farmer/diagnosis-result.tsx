"use client";

import Link from "next/link";
import {
  ArrowsClockwise,
  FirstAidKit,
  MagnifyingGlass,
  ShoppingCart,
  WifiSlash,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfidenceBar } from "@/components/farmer/confidence-bar";
import { SeverityBadge } from "@/components/farmer/severity-badge";
import { TtsButton } from "@/components/farmer/tts-button";
import type { DiagnosisResult } from "@/lib/mock-data";

export function DiagnosisResultView({
  result,
  thumbnail,
  offlineMock,
  onRescan,
}: {
  result: DiagnosisResult;
  thumbnail: string | null;
  offlineMock: boolean;
  onRescan: () => void;
}) {
  const ttsText = `Kết quả chẩn đoán: ${result.disease_name}. Triệu chứng: ${result.symptoms}. Cách điều trị: ${result.treatment}`;

  return (
    <div className="space-y-4">
      {offlineMock && (
        <p className="flex items-center gap-2 rounded-xl bg-accent/10 p-3 text-sm text-accent">
          <WifiSlash weight="bold" className="size-5 shrink-0" />
          Kết quả minh họa (chưa kết nối máy chủ AI).
        </p>
      )}

      <div className="flex items-center gap-4">
        {thumbnail && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={thumbnail}
            alt="Ảnh lá đã quét"
            className="size-20 shrink-0 rounded-xl border-2 border-border object-cover"
          />
        )}
        <div className="space-y-1">
          <h2 className="text-xl font-bold leading-tight text-destructive">
            {result.disease_name}
          </h2>
          <SeverityBadge severity={result.severity} />
        </div>
      </div>

      <ConfidenceBar value={result.confidence} />

      <TtsButton text={ttsText} />

      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MagnifyingGlass weight="bold" className="size-5 text-primary" />
            Triệu chứng
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base leading-relaxed">
          {result.symptoms}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-primary/40">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg text-primary">
            <FirstAidKit weight="duotone" className="size-5" />
            Cách điều trị
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-base leading-relaxed">
          <p>{result.treatment}</p>
          {result.recommended_products.length > 0 && (
            <ul className="space-y-2">
              {result.recommended_products.map((p) => (
                <li key={p.name} className="rounded-xl bg-secondary p-3 text-sm">
                  <span className="block font-bold">{p.name}</span>
                  <span className="text-muted-foreground">
                    Liều lượng: {p.dosage}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3 pt-2">
        <Button
          asChild
          size="lg"
          className="h-14 w-full rounded-2xl text-lg font-bold"
        >
          <Link href="/shop">
            <ShoppingCart weight="fill" className="mr-2 !size-5" /> Mua thuốc đặc trị
          </Link>
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="h-14 w-full rounded-2xl text-lg"
          onClick={onRescan}
        >
          <ArrowsClockwise weight="bold" className="mr-2 !size-5" /> Quét lá khác
        </Button>
      </div>
    </div>
  );
}
