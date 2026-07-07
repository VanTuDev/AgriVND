"use client";

import { useState } from "react";

import { Analyzing } from "@/components/farmer/analyzing";
import { CropPicker } from "@/components/farmer/crop-picker";
import { DiagnosisResultView } from "@/components/farmer/diagnosis-result";
import { PageHeader } from "@/components/farmer/page-header";
import { PhotoCapture } from "@/components/farmer/photo-capture";
import { StepIndicator } from "@/components/farmer/step-indicator";
import { Button } from "@/components/ui/button";
import { addPoints, addToHistory, makeThumbnail } from "@/lib/history";
import type { CropType, DiagnosisResult } from "@/lib/mock-data";

type Step = "crop" | "photo" | "analyzing" | "result" | "error";

const POINTS_PER_SCAN = 10;
const STEP_LABELS = ["Chọn loại cây", "Chụp ảnh lá"];

export default function ScanPage() {
  const [step, setStep] = useState<Step>("crop");
  const [crop, setCrop] = useState<CropType>("RICE");
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [offlineMock, setOfflineMock] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function analyze(file: File) {
    setStep("analyzing");
    try {
      const thumb = await makeThumbnail(file);
      setThumbnail(thumb);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("crop_type", crop);

      const res = await fetch("/api/diagnose", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error ?? "Có lỗi xảy ra, bác thử lại nhé.");
        setStep("error");
        return;
      }

      setResult(data);
      setOfflineMock(Boolean(data.offline_mock));
      addToHistory({
        id: crypto.randomUUID(),
        scannedAt: new Date().toISOString(),
        crop,
        diseaseName: data.disease_name,
        confidence: data.confidence,
        severity: data.severity,
        thumbnail: thumb,
      });
      addPoints(POINTS_PER_SCAN);
      setStep("result");
    } catch {
      setErrorMessage("Không phân tích được ảnh, bác thử lại nhé.");
      setStep("error");
    }
  }

  function reset() {
    setStep("crop");
    setResult(null);
    setThumbnail(null);
    setOfflineMock(false);
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-4">
      {step === "crop" && (
        <>
          <PageHeader title="Cây của bác là cây gì?" />
          <StepIndicator current={1} total={2} labels={STEP_LABELS} />
          <CropPicker
            onSelect={(selected) => {
              setCrop(selected);
              setStep("photo");
            }}
          />
        </>
      )}

      {step === "photo" && (
        <>
          <PageHeader
            title="Chụp rõ chiếc lá bị bệnh"
            onBack={() => setStep("crop")}
          />
          <StepIndicator current={2} total={2} labels={STEP_LABELS} />
          <PhotoCapture
            hint="Đưa lá vào giữa khung hình, chụp nơi đủ sáng, cách lá khoảng 1 gang tay."
            onConfirm={analyze}
          />
        </>
      )}

      {step === "analyzing" && <Analyzing message="Đang phân tích ảnh lá…" />}

      {step === "result" && result && (
        <>
          <PageHeader title="Kết quả chẩn đoán" onBack={reset} />
          <DiagnosisResultView
            result={result}
            thumbnail={thumbnail}
            offlineMock={offlineMock}
            onRescan={reset}
          />
        </>
      )}

      {step === "error" && (
        <div className="space-y-4 pt-10 text-center">
          <p className="text-xl font-semibold text-destructive">
            {errorMessage}
          </p>
          <Button
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => setStep("photo")}
          >
            Chụp lại
          </Button>
        </div>
      )}
    </div>
  );
}
