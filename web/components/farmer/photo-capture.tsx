"use client";

import { useRef, useState } from "react";
import { Camera, Upload, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PhotoCapture({
  title,
  hint,
  onConfirm,
  confirmLabel = "PHÂN TÍCH NGAY",
}: {
  title: string;
  hint: string;
  onConfirm: (file: File) => void;
  confirmLabel?: string;
}) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function handleFile(selected: File | undefined) {
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  return (
    <div className="space-y-4">
      <h1 className="text-center text-2xl font-bold text-primary">{title}</h1>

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
            className="mx-auto max-h-80 w-full rounded-2xl border-2 border-border object-contain bg-black/5"
          />
          <Button
            size="lg"
            className="h-16 w-full rounded-2xl text-xl font-bold"
            onClick={() => file && onConfirm(file)}
          >
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => cameraRef.current?.click()}
          >
            <RefreshCw className="mr-2 !size-5" /> Chụp lại
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-center text-muted-foreground">{hint}</p>
          <Button
            size="lg"
            className="h-20 w-full rounded-2xl text-xl font-bold"
            onClick={() => cameraRef.current?.click()}
          >
            <Camera className="mr-2 !size-7" /> CHỤP ẢNH
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => galleryRef.current?.click()}
          >
            <Upload className="mr-2 !size-5" /> Chọn ảnh có sẵn
          </Button>
        </div>
      )}
    </div>
  );
}
