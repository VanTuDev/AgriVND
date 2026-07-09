"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { ConfidenceBar } from "@/components/farmer/confidence-bar";
import { SeverityBadge } from "@/components/farmer/severity-badge";
import { TtsButton } from "@/components/farmer/tts-button";
import type { DiagnosisResult } from "@/lib/mock-data";

export function DiagnosisResultView({
  result,
  thumbnail,
  onRescan,
}: {
  result: DiagnosisResult;
  thumbnail: string | null;
  onRescan: () => void;
}) {
  const ttsText = `Kết quả chẩn đoán: ${result.disease_name}. Triệu chứng: ${result.symptoms}. Cách điều trị: ${result.treatment}`;

  return (
    <div className="space-y-4">
      {thumbnail && (
        <section className="relative -mx-4 aspect-video w-[calc(100%+2rem)] overflow-hidden bg-surface-dim">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnail}
            alt="Ảnh lá đã quét"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent p-container-margin">
            <div className="mb-2 flex w-fit items-center gap-2 rounded-full bg-primary-container px-3 py-1 text-on-primary-container">
              <MaterialIcon name="check_circle" filled className="text-[18px]" />
              <span className="font-label-lg text-label-lg uppercase tracking-wider">
                Chẩn Đoán Hoàn Tất
              </span>
            </div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white">
              {result.disease_name}
            </h2>
            <div className="mt-1 flex items-center gap-3">
              <span className="font-body-md text-body-md text-white/90">
                Độ tin cậy: {Math.round(result.confidence * 100)}%
              </span>
              <SeverityBadge severity={result.severity} />
            </div>
          </div>
        </section>
      )}

      {!thumbnail && (
        <div className="space-y-2">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
            {result.disease_name}
          </h2>
          <SeverityBadge severity={result.severity} />
        </div>
      )}

      <ConfidenceBar value={result.confidence} />

      <TtsButton text={ttsText} />

      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-sm">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-surface-container">
            <MaterialIcon name="visibility" className="text-tertiary" />
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Triệu chứng
          </h3>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          {result.symptoms}
        </p>
      </div>

      <div className="rounded-xl border border-l-4 border-outline-variant border-l-primary bg-surface-container-lowest p-md shadow-sm">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary-fixed">
            <MaterialIcon name="medication" className="text-primary" />
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Phác đồ điều trị
          </h3>
        </div>
        <div className="space-y-3">
          <p className="font-body-md text-body-md text-on-surface-variant">
            {result.treatment}
          </p>
          {result.recommended_products.length > 0 && (
            <div className="space-y-3">
              {result.recommended_products.map((p) => (
                <div
                  key={p.name}
                  className="rounded-lg border border-primary-fixed-dim bg-surface-container-low p-sm"
                >
                  <span className="font-label-lg text-label-lg mb-1 block text-primary">
                    Thuốc đặc trị đề xuất
                  </span>
                  <p className="font-body-md text-body-md font-bold text-on-surface">
                    {p.name}
                  </p>
                  <p className="mt-1 text-sm italic text-on-surface-variant">
                    Liều lượng: {p.dosage}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          asChild
          size="lg"
          className="h-14 rounded-xl border-2 border-secondary bg-surface-container-lowest font-bold text-secondary hover:bg-surface-container"
        >
          <Link href="/experts">
            <MaterialIcon name="support_agent" className="mr-2" /> Tư vấn
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          className="h-14 rounded-xl bg-primary font-bold text-on-primary shadow-lg"
        >
          <Link href="/shop">
            <MaterialIcon name="shopping_cart" className="mr-2" /> Mua thuốc
          </Link>
        </Button>
      </div>

      <Button
        variant="outline"
        size="lg"
        className="h-14 w-full rounded-xl border-2 border-outline-variant text-body-lg"
        onClick={onRescan}
      >
        <MaterialIcon name="refresh" className="mr-2" /> Quét lá khác
      </Button>
    </div>
  );
}
