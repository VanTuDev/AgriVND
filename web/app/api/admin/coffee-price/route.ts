import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Lịch sử giá cà phê admin đã nhập, mới nhất trước. Phase sau: bảo vệ
// route này bằng auth ADMIN.
export async function GET() {
  const items = await prisma.coffeePrice.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ items });
}

// Admin nhập giá cà phê hôm nay (VNĐ/kg). Mỗi lần gọi tạo 1 dòng mới —
// giá hiện tại luôn là dòng mới nhất. Phase sau: bảo vệ route này bằng
// auth ADMIN, lấy setBy từ session thay vì body.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const priceVnd = Number(body?.priceVnd);

  if (!Number.isFinite(priceVnd) || priceVnd <= 0) {
    return NextResponse.json(
      { error: "priceVnd phải là số dương (VNĐ/kg)." },
      { status: 400 }
    );
  }

  const created = await prisma.coffeePrice.create({
    data: { priceVnd: Math.round(priceVnd), setBy: body?.setBy || null },
  });

  return NextResponse.json({ ok: true, item: created });
}
