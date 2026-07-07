import { NextRequest, NextResponse } from "next/server";

import { isCropType } from "@/lib/crops";
import { getOrCreateDeviceUser } from "@/lib/db-user";
import { makeId } from "@/lib/history";
import { prisma } from "@/lib/prisma";
import { uploadContributionImage } from "@/lib/storage";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL ?? "http://localhost:8000";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// Nông dân góp ảnh lá vào kho dữ liệu (Section 7 Readme). Luồng:
// lọc ảnh rác (best-effort qua AI service) → upload Storage → tạo
// Contribution (PENDING) chờ admin duyệt. Không cộng điểm ở đây — điểm
// trao khi admin DUYỆT (chống spam kiếm điểm).
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const image = formData.get("image");
  const cropType = formData.get("crop_type");
  const deviceId = formData.get("device_id");

  if (!(image instanceof File)) {
    return NextResponse.json({ error: "Thiếu ảnh." }, { status: 400 });
  }
  if (image.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Ảnh vượt quá 10MB." }, { status: 413 });
  }
  if (!isCropType(cropType)) {
    return NextResponse.json({ error: "Loại cây không hợp lệ." }, { status: 400 });
  }
  if (typeof deviceId !== "string" || !deviceId.startsWith("dev_")) {
    return NextResponse.json({ error: "Thiếu định danh thiết bị." }, { status: 400 });
  }

  // Lọc ảnh rác — best-effort: AI service chết thì vẫn cho góp.
  try {
    const filterForm = new FormData();
    filterForm.append("image", image);
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/filter/spam`, {
      method: "POST",
      body: filterForm,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) {
      const quality = await res.json();
      if (!quality.is_valid) {
        return NextResponse.json({ error: quality.reason }, { status: 422 });
      }
    }
  } catch {
    // bỏ qua khi AI service không sẵn sàng
  }

  try {
    const user = await getOrCreateDeviceUser(deviceId);
    const ext = (image.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${cropType.toLowerCase()}/${user.id}/${makeId()}.${ext}`;
    await uploadContributionImage(path, image);

    const contribution = await prisma.contribution.create({
      data: {
        userId: user.id,
        imageUrl: path,
        cropType,
        status: "PENDING",
      },
    });
    return NextResponse.json({ id: contribution.id, status: "PENDING" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi máy chủ." },
      { status: 500 }
    );
  }
}
