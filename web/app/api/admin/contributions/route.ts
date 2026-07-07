import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { signedImageUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

// Danh sách ảnh chờ duyệt cho admin. Ảnh ở bucket private nên tạo signed
// URL để hiển thị. Phase sau: bảo vệ route này bằng auth ADMIN.
export async function GET() {
  const pending = await prisma.contribution.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 60,
    include: { user: { select: { phone: true } } },
  });

  const items = await Promise.all(
    pending.map(async (c) => ({
      id: c.id,
      cropType: c.cropType,
      farmer: c.user.phone,
      createdAt: c.createdAt.toISOString(),
      imageUrl: await signedImageUrl(c.imageUrl).catch(() => ""),
    }))
  );

  return NextResponse.json({ items });
}
