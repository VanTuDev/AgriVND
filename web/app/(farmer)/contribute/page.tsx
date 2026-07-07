"use client";

import { useState } from "react";
import { CheckCircle, HandHeart } from "@phosphor-icons/react";

import { Analyzing } from "@/components/farmer/analyzing";
import { CropPicker } from "@/components/farmer/crop-picker";
import { PageHeader } from "@/components/farmer/page-header";
import { PhotoCapture } from "@/components/farmer/photo-capture";
import { Button } from "@/components/ui/button";
import { getDeviceId } from "@/lib/device";
import type { CropType } from "@/lib/mock-data";

type Step = "intro" | "crop" | "photo" | "sending" | "done" | "error";

export default function ContributePage() {
  const [step, setStep] = useState<Step>("intro");
  const [crop, setCrop] = useState<CropType>("RICE");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(file: File) {
    setStep("sending");
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("crop_type", crop);
      formData.append("device_id", getDeviceId());

      const res = await fetch("/api/contribute", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? "Gửi ảnh không thành công.");
        setStep("error");
        return;
      }
      setStep("done");
    } catch {
      setErrorMessage("Không gửi được ảnh, bác kiểm tra mạng rồi thử lại.");
      setStep("error");
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-4">
      {step === "intro" && (
        <>
          <PageHeader title="Góp ảnh vào kho dữ liệu" />
          <div className="space-y-5 pt-4 text-center">
            <HandHeart weight="duotone" className="mx-auto size-20 text-primary" />
            <p className="text-lg leading-relaxed">
              Ảnh lá bệnh của bác giúp AgriViet dạy AI ngày càng chẩn đoán
              chính xác hơn cho bà con.
            </p>
            <p className="rounded-2xl bg-secondary p-4 text-base">
              Mỗi ảnh được <b className="text-primary">chuyên gia duyệt</b> sẽ
              cộng <b className="text-primary">+20 điểm</b> đổi quà.
            </p>
            <Button
              size="lg"
              className="h-16 w-full rounded-2xl text-xl font-bold"
              onClick={() => setStep("crop")}
            >
              Bắt đầu góp ảnh
            </Button>
          </div>
        </>
      )}

      {step === "crop" && (
        <>
          <PageHeader title="Ảnh này là cây gì?" onBack={() => setStep("intro")} />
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
          <PageHeader title="Chụp lá cần góp" onBack={() => setStep("crop")} />
          <PhotoCapture
            hint="Chụp rõ vùng lá có dấu hiệu bệnh. Ảnh càng rõ, AI học càng tốt."
            confirmLabel="GỬI GÓP ẢNH"
            onConfirm={submit}
          />
        </>
      )}

      {step === "sending" && <Analyzing message="Đang gửi ảnh lên kho dữ liệu…" />}

      {step === "done" && (
        <div className="space-y-5 pt-16 text-center">
          <CheckCircle weight="fill" className="mx-auto size-24 text-primary" />
          <h1 className="text-2xl font-bold text-primary">Cảm ơn bác!</h1>
          <p className="text-lg leading-relaxed">
            Ảnh đã được gửi. Chuyên gia sẽ duyệt trong thời gian sớm nhất và
            cộng điểm cho bác.
          </p>
          <div className="space-y-3">
            <Button
              size="lg"
              className="h-14 w-full rounded-2xl text-lg"
              onClick={() => setStep("crop")}
            >
              Góp thêm ảnh
            </Button>
          </div>
        </div>
      )}

      {step === "error" && (
        <div className="space-y-4 pt-16 text-center">
          <p className="text-xl font-semibold text-destructive">
            {errorMessage}
          </p>
          <Button
            size="lg"
            className="h-14 w-full rounded-2xl text-lg"
            onClick={() => setStep("photo")}
          >
            Thử lại
          </Button>
        </div>
      )}
    </div>
  );
}
