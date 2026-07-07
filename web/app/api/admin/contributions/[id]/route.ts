import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

const POINTS_PER_APPROVED = 20;

// Admin duyệt/từ chối một ảnh đóng góp. Duyệt = gán nhãn bệnh + cộng
// điểm cho người góp (một giao dịch). Phase sau: bảo vệ bằng auth ADMIN.
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json().catch(() => ({}));
  const decision = body.decision as "APPROVED" | "REJECTED" | undefined;
  const label = typeof body.label === "string" ? body.label : null;

  if (decision !== "APPROVED" && decision !== "REJECTED") {
    return NextResponse.json({ error: "Quyết định không hợp lệ." }, { status: 400 });
  }
  if (decision === "APPROVED" && !label) {
    return NextResponse.json(
      { error: "Cần gán nhãn bệnh trước khi duyệt." },
      { status: 400 }
    );
  }

  const contribution = await prisma.contribution.findUnique({
    where: { id: params.id },
  });
  if (!contribution) {
    return NextResponse.json({ error: "Không tìm thấy ảnh." }, { status: 404 });
  }
  if (contribution.status !== "PENDING") {
    return NextResponse.json({ error: "Ảnh đã được xử lý." }, { status: 409 });
  }

  const pointsAwarded = decision === "APPROVED" ? POINTS_PER_APPROVED : 0;

  await prisma.$transaction(async (tx) => {
    await tx.contribution.update({
      where: { id: params.id },
      data: {
        status: decision,
        labeledDisease: decision === "APPROVED" ? label : null,
        pointsAwarded,
        reviewedAt: new Date(),
      },
    });
    if (pointsAwarded > 0) {
      await tx.user.update({
        where: { id: contribution.userId },
        data: { points: { increment: pointsAwarded } },
      });
    }
  });

  return NextResponse.json({ ok: true, pointsAwarded });
}
