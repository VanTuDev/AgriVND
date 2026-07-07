import { NextRequest, NextResponse } from "next/server";

import { fallbackDiagnoses, type CropType } from "@/lib/mock-data";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// Proxy sang AI service; nếu service không chạy thì trả mock JSON để app
// vẫn demo được trọn flow (giai đoạn chưa nối hạ tầng).
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const cropType = (formData.get("crop_type") as CropType) ?? "RICE";

  const image = formData.get("image");
  if (image instanceof File && image.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Ảnh vượt quá 10MB — bác chụp lại với độ phân giải thấp hơn nhé." },
      { status: 413 }
    );
  }

  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/diagnose`, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(15_000),
    });
    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data.detail ?? "Ảnh không hợp lệ." },
        { status: res.status }
      );
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({
      ...fallbackDiagnoses[cropType],
      used_llm_fallback: false,
      offline_mock: true,
    });
  }
}
