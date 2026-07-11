"use client";

import Link from "next/link";
import {
  CheckCircle,
  Eye,
  Pill,
  ShoppingCart,
  ArrowClockwise,
  Headset,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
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
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {thumbnail && (
        <section className="relative -mx-4 aspect-video w-[calc(100%+2rem)] overflow-hidden bg-surface-dim shadow-elevation-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbnail}
            alt="Ảnh lá đã quét"
            className="size-full object-cover"
          />
          <div className="gradient-scrim-bottom absolute inset-0 flex flex-col justify-end p-container-margin">
            <div className="mb-2 flex w-fit items-center gap-2 rounded-full bg-primary px-3 py-1 text-white shadow-elevation-1">
              <CheckCircle weight="fill" className="size-[18px]" />
              <span className="font-label-lg text-label-lg uppercase tracking-wider">
                Chẩn Đoán Hoàn Tất
              </span>
            </div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.4)]">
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

      <div className="animate-in fade-in slide-in-from-bottom-2 stagger-1 rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-elevation-1">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container">
            <Eye weight="bold" className="size-5 text-tertiary" />
          </div>
          <h3 className="font-title-md text-title-md text-on-surface">Triệu chứng</h3>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          {result.symptoms}
        </p>
      </div>

      <div className="gradient-card-tint animate-in fade-in slide-in-from-bottom-2 stagger-2 rounded-xl border border-l-4 border-outline-variant border-l-primary bg-surface-container-lowest p-md shadow-elevation-2">
        <div className="mb-sm flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary shadow-elevation-1">
            <Pill weight="fill" className="size-5 text-white" />
          </div>
          <h3 className="font-title-md text-title-md text-on-surface">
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
                  className="rounded-lg border border-primary-fixed-dim bg-surface-container-low p-sm shadow-elevation-1"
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
          className="h-14 rounded-xl border-2 border-secondary bg-surface-container-lowest font-bold text-secondary transition-transform active:scale-[0.97]"
        >
          <Link href="/experts">
            <Headset weight="fill" className="mr-2 size-5" /> Tư vấn
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          className="h-14 rounded-xl bg-primary font-bold text-white shadow-elevation-2 transition-transform active:scale-[0.97]"
        >
          <Link href="/shop">
            <ShoppingCart weight="fill" className="mr-2 size-5" /> Mua thuốc
          </Link>
        </Button>
      </div>

      <Button
        variant="outline"
        size="lg"
        className="h-14 w-full rounded-xl border-2 border-outline-variant text-body-lg transition-transform active:scale-[0.98]"
        onClick={onRescan}
      >
        <ArrowClockwise weight="bold" className="mr-2 size-5" /> Quét lá khác
      </Button>
    </div>
  );
}
