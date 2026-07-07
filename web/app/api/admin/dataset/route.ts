import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { signedImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

// Kho ảnh đã duyệt + gán nhãn — nguyên liệu train model (Đường 2).
// Trả kèm signed URL để xem/tải. Phase sau: bảo vệ bằng auth ADMIN.
export async function GET() {
  const approved = await prisma.contribution.findMany({
    where: { status: "APPROVED" },
    orderBy: { reviewedAt: "desc" },
    take: 200,
  });

  // Thống kê số ảnh theo từng nhãn bệnh (để biết dataset lệch chỗ nào).
  const byLabel = new Map<string, number>();
  for (const c of approved) {
    const key = `${c.cropType} · ${c.labeledDisease ?? "?"}`;
    byLabel.set(key, (byLabel.get(key) ?? 0) + 1);
  }

  const items = await Promise.all(
    approved.map(async (c) => ({
      id: c.id,
      cropType: c.cropType,
      label: c.labeledDisease,
      reviewedAt: c.reviewedAt?.toISOString() ?? null,
      imageUrl: await signedImageUrl(c.imageUrl).catch(() => ""),
    }))
  );

  return NextResponse.json({
    total: approved.length,
    distribution: Array.from(byLabel, ([label, count]) => ({ label, count })),
    items,
  });
}
