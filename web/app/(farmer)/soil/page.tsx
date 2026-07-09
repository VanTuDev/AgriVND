"use client";

import { useState } from "react";

import { Analyzing } from "@/components/farmer/analyzing";
import { PageHeader } from "@/components/farmer/page-header";
import { PhotoCapture } from "@/components/farmer/photo-capture";
import { SoilResultView } from "@/components/farmer/soil-result";
import { Button } from "@/components/ui/button";
import type { SoilResult } from "@/lib/mock-data";

type Step = "photo" | "analyzing" | "result" | "error";

export default function SoilPage() {
  const [step, setStep] = useState<Step>("photo");
  const [result, setResult] = useState<SoilResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function analyze(file: File) {
    setStep("analyzing");
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("kit_id", "KIT-DEMO");

      const res = await fetch("/api/soil", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error ?? "Có lỗi xảy ra, bác thử lại nhé.");
        setStep("error");
        return;
      }

      setResult(data);
      setStep("result");
    } catch {
      setErrorMessage("Không phân tích được ảnh, bác thử lại nhé.");
      setStep("error");
    }
  }

  if (step === "photo") {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Phân tích đất" />
        <PhotoCapture
          hint="Đặt giấy thử pH lên Bảng màu chuẩn AgriViet rồi chụp thẳng từ trên xuống."
          onConfirm={analyze}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-container-margin py-base">
      {step === "analyzing" && <Analyzing message="Đang phân tích mẫu đất…" />}

      {step === "result" && result && (
        <>
          <PageHeader title="Kết quả phân tích đất" onBack={() => setStep("photo")} />
          <SoilResultView result={result} onRetest={() => setStep("photo")} />
        </>
      )}

      {step === "error" && (
        <div className="space-y-4 pt-10 text-center">
          <p className="font-headline-md-mobile text-headline-md-mobile text-error">
            {errorMessage}
          </p>
          <Button
            size="lg"
            className="h-14 w-full rounded-xl text-body-lg"
            onClick={() => setStep("photo")}
          >
            Chụp lại
          </Button>
        </div>
      )}
    </div>
  );
}
