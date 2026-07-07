"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowsClockwise, Camera, Images, MagnifyingGlass } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

export function PhotoCapture({
  hint,
  onConfirm,
  confirmLabel = "PHÂN TÍCH NGAY",
}: {
  hint: string;
  onConfirm: (file: File) => void;
  confirmLabel?: string;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Thu hồi objectURL khi unmount / đổi ảnh để tránh rò rỉ bộ nhớ.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(selected: File | undefined) {
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  return (
    <div className="space-y-4">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {previewUrl ? (
        <div className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Ảnh đã chọn"
            className="mx-auto max-h-80 w-full rounded-2xl border-2 border-border bg-black/5 object-contain"
          />
          <Button
            size="lg"
            className="h-16 w-full rounded-2xl text-xl font-bold"
            onClick={() => file && onConfirm(file)}
          >
            <MagnifyingGlass weight="bold" className="mr-2 !size-6" />
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => cameraRef.current?.click()}
          >
            <ArrowsClockwise weight="bold" className="mr-2 !size-5" /> Chụp lại
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-center">
            <p className="text-base leading-relaxed text-foreground">{hint}</p>
          </div>
          <Button
            size="lg"
            className="h-20 w-full rounded-2xl text-xl font-bold"
            onClick={() => cameraRef.current?.click()}
          >
            <Camera weight="fill" className="mr-2 !size-8" /> CHỤP ẢNH
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => galleryRef.current?.click()}
          >
            <Images weight="bold" className="mr-2 !size-5" /> Chọn ảnh có sẵn
          </Button>
        </div>
      )}
    </div>
  );
}
