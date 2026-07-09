"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";

type CameraStatus = "requesting" | "live" | "denied" | "unsupported";

export function PhotoCapture({
  hint,
  onConfirm,
  confirmLabel = "PHÂN TÍCH NGAY",
}: {
  hint: string;
  onConfirm: (file: File) => void;
  confirmLabel?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<CameraStatus>("requesting");
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setTorchOn(false);
    setTorchSupported(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      const track = stream.getVideoTracks()[0];
      const capabilities = track?.getCapabilities?.() as
        | (MediaTrackCapabilities & { torch?: boolean })
        | undefined;
      setTorchSupported(Boolean(capabilities && "torch" in capabilities));
      setStatus("live");
    } catch (err) {
      const name = (err as DOMException)?.name;
      setStatus(name === "NotAllowedError" || name === "PermissionDeniedError" ? "denied" : "unsupported");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(selected: File | undefined) {
    if (!selected) return;
    stopStream();
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const captured = new File([blob], `la-cay-${Date.now()}.jpg`, { type: "image/jpeg" });
        stopStream();
        setFile(captured);
        setPreviewUrl(URL.createObjectURL(captured));
      },
      "image/jpeg",
      0.92,
    );
  }

  function retake() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    startCamera();
  }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn }] as unknown as MediaTrackConstraintSet[] });
      setTorchOn((v) => !v);
    } catch {
      // Torch không được hỗ trợ trên thiết bị này, bỏ qua.
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  }

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {previewUrl ? (
        <div className="space-y-4 px-container-margin">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Ảnh đã chọn"
            className="mx-auto max-h-80 w-full rounded-xl border border-outline-variant bg-black/5 object-contain"
          />
          <Button
            size="lg"
            className="h-16 w-full rounded-xl font-headline-md-mobile text-headline-md-mobile"
            onClick={() => file && onConfirm(file)}
          >
            <MaterialIcon name="search" filled className="mr-2 text-[24px]" />
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-14 w-full rounded-xl border-2 border-secondary font-body-lg text-body-lg text-secondary"
            onClick={retake}
          >
            <MaterialIcon name="refresh" className="mr-2 text-[20px]" /> Chụp lại
          </Button>
        </div>
      ) : status === "live" || status === "requesting" ? (
        <div className="relative -mx-4 flex min-h-[70vh] flex-col items-center justify-center overflow-hidden bg-black">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />

          {status === "requesting" && (
            <div className="z-20 flex flex-col items-center gap-2 text-white">
              <MaterialIcon name="progress_activity" className="animate-spin text-[28px]" />
              <p className="font-body-md text-body-md">Đang xin quyền dùng camera...</p>
            </div>
          )}

          <div className="absolute top-8 left-1/2 z-20 w-[85%] max-w-md -translate-x-1/2">
            <div className="rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-center backdrop-blur-md">
              <p className="font-body-md text-white">{hint}</p>
            </div>
          </div>

          {status === "live" && (
            <div className="relative z-10 h-[80vw] max-h-[320px] w-[80vw] max-w-[320px] rounded-3xl border border-white/30">
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
                <div className="absolute left-0 top-[10%] h-0.5 w-full animate-pulse bg-gradient-to-r from-transparent via-primary-fixed to-transparent shadow-[0_0_15px_#aef1c8]" />
              </div>
              <div className="absolute left-0 top-0 size-10 rounded-tl-3xl border-b-0 border-r-0 border-4 border-white" />
              <div className="absolute right-0 top-0 size-10 rounded-tr-3xl border-b-0 border-l-0 border-4 border-white" />
              <div className="absolute bottom-0 left-0 size-10 rounded-bl-3xl border-r-0 border-t-0 border-4 border-white" />
              <div className="absolute bottom-0 right-0 size-10 rounded-br-3xl border-l-0 border-t-0 border-4 border-white" />
            </div>
          )}

          <div className="absolute bottom-0 z-20 flex w-full flex-col items-center gap-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-container-margin pb-10 pt-20">
            <div className="flex w-full max-w-sm items-center justify-between">
              <button
                onClick={() => galleryRef.current?.click()}
                className="flex flex-col items-center gap-1 text-white transition-transform active:scale-90"
              >
                <div className="flex size-12 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm">
                  <MaterialIcon name="photo_library" />
                </div>
                <span className="font-label-lg text-[11px]">Chọn từ thư viện</span>
              </button>

              <button
                onClick={capture}
                disabled={status !== "live"}
                className="flex flex-col items-center gap-2 disabled:opacity-40"
              >
                <div className="flex size-[72px] items-center justify-center rounded-full border-4 border-white transition-transform active:scale-90">
                  <div className="size-14 rounded-full bg-white" />
                </div>
                <span className="font-label-lg mt-1 tracking-widest text-white">
                  CHỤP ẢNH
                </span>
              </button>

              <button
                onClick={toggleTorch}
                disabled={!torchSupported}
                className="flex flex-col items-center gap-1 text-white transition-transform active:scale-90 disabled:opacity-40"
              >
                <div
                  className={`flex size-12 items-center justify-center rounded-full border border-white/20 backdrop-blur-sm ${torchOn ? "bg-primary-fixed text-on-primary-fixed" : "bg-white/10"}`}
                >
                  <MaterialIcon name={torchOn ? "flash_on" : "flash_off"} />
                </div>
                <span className="font-label-lg text-[11px]">Đèn flash</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 px-container-margin">
          <div className="flex items-start gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
            <MaterialIcon
              name={status === "denied" ? "no_photography" : "info"}
              className="mt-0.5 text-primary"
            />
            <p className="font-body-md text-body-md text-on-surface-variant">
              {status === "denied"
                ? "Bác chưa cấp quyền camera cho trình duyệt nên không chụp trực tiếp được. Bác có thể cấp quyền lại hoặc tải ảnh có sẵn lên."
                : "Thiết bị này không hỗ trợ chụp ảnh trực tiếp. Bác hãy tải một ảnh lá cây có sẵn lên nhé."}
            </p>
          </div>

          {status === "denied" && (
            <Button
              variant="outline"
              size="lg"
              className="h-14 w-full rounded-xl border-2 border-primary font-body-lg text-body-lg text-primary"
              onClick={startCamera}
            >
              <MaterialIcon name="videocam" className="mr-2 text-[20px]" /> Cấp quyền camera
            </Button>
          )}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => galleryRef.current?.click()}
            className={`flex min-h-[45vh] cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              isDragging ? "border-primary bg-primary-container/10" : "border-outline-variant bg-surface-container-lowest"
            }`}
          >
            <div className="flex size-16 items-center justify-center rounded-full bg-primary-fixed">
              <MaterialIcon name="upload_file" className="text-[32px] text-primary" />
            </div>
            <div>
              <p className="font-headline-md-mobile text-headline-md-mobile text-on-surface">
                Kéo thả ảnh vào đây
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                hoặc bấm để chọn ảnh từ máy
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
