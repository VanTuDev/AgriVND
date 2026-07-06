import { NextRequest, NextResponse } from "next/server";

import { fallbackSoil } from "@/lib/mock-data";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";

// Proxy sang AI service; fallback mock JSON khi service không chạy.
export async function POST(request: NextRequest) {
  const formData = await request.formData();

  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/soil/analyze`, {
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
    return NextResponse.json({ ...fallbackSoil, offline_mock: true });
  }
}
