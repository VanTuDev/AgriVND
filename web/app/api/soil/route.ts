import { NextRequest, NextResponse } from "next/server";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// Proxy sang AI service (Gemini Vision). KHÔNG có kết quả mock: AI service
// tắt/timeout → báo lỗi thật để người dùng biết và thử lại.
export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const image = formData.get("image");
  if (image instanceof File && image.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Ảnh vượt quá 10MB — bác chụp lại với độ phân giải thấp hơn nhé." },
      { status: 413 }
    );
  }

  let res: Response;
  try {
    res = await fetch(`${AI_SERVICE_URL}/api/v1/soil/analyze`, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Không kết nối được máy chủ AI. Bác kiểm tra mạng rồi thử lại nhé.",
      },
      { status: 503 }
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(
      { error: data.detail ?? "Phân tích đất thất bại, bác thử lại nhé." },
      { status: res.status }
    );
  }
  return NextResponse.json(data);
}
