"use client";

import { useState } from "react";

import { Analyzing } from "@/components/farmer/analyzing";
import { CropPicker } from "@/components/farmer/crop-picker";
import { PageHeader } from "@/components/farmer/page-header";
import { PhotoCapture } from "@/components/farmer/photo-capture";
import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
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

  if (step === "photo") {
    return (
      <div className="flex min-h-screen flex-col">
        <PageHeader title="Chụp lá cần góp" onBack={() => setStep("crop")} />
        <PhotoCapture
          hint="Chụp rõ vùng lá có dấu hiệu bệnh. Ảnh càng rõ, AI học càng tốt."
          confirmLabel="GỬI GÓP ẢNH"
          onConfirm={submit}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-container-margin py-base">
      {step === "intro" && (
        <>
          <PageHeader title="Góp ảnh vào kho dữ liệu" />
          <div className="space-y-5 pt-4 text-center">
            <MaterialIcon name="volunteer_activism" className="mx-auto text-[80px] text-primary" />
            <p className="font-body-lg text-body-lg text-on-surface">
              Ảnh lá bệnh của bác giúp AgriViet dạy AI ngày càng chẩn đoán
              chính xác hơn cho bà con.
            </p>
            <p className="rounded-xl bg-primary-container/30 p-4 font-body-md text-body-md text-on-surface">
              Mỗi ảnh được <b className="text-primary">chuyên gia duyệt</b> sẽ
              cộng <b className="text-primary">+20 điểm</b> đổi quà.
            </p>
            <Button
              size="lg"
              className="h-16 w-full rounded-xl font-headline-md-mobile text-headline-md-mobile"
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

      {step === "sending" && <Analyzing message="Đang gửi ảnh lên kho dữ liệu…" />}

      {step === "done" && (
        <div className="space-y-5 pt-16 text-center">
          <MaterialIcon name="check_circle" filled className="mx-auto text-[96px] text-primary" />
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
            Cảm ơn bác!
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface">
            Ảnh đã được gửi. Chuyên gia sẽ duyệt trong thời gian sớm nhất và
            cộng điểm cho bác.
          </p>
          <Button
            size="lg"
            className="h-14 w-full rounded-xl text-body-lg"
            onClick={() => setStep("crop")}
          >
            Góp thêm ảnh
          </Button>
        </div>
      )}

      {step === "error" && (
        <div className="space-y-4 pt-16 text-center">
          <p className="font-headline-md-mobile text-headline-md-mobile text-error">
            {errorMessage}
          </p>
          <Button
            size="lg"
            className="h-14 w-full rounded-xl text-body-lg"
            onClick={() => setStep("photo")}
          >
            Thử lại
          </Button>
        </div>
      )}
    </div>
  );
}
