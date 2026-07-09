import { ReviewQueue } from "@/components/admin/review-queue";
import { StatTile } from "@/components/admin/stat-tile";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [pending, approved, totalContrib, users] = await Promise.all([
    prisma.contribution.count({ where: { status: "PENDING" } }),
    prisma.contribution.count({ where: { status: "APPROVED" } }),
    prisma.contribution.count(),
    prisma.user.count(),
  ]);

  const approvalRate =
    totalContrib > 0 ? Math.round((approved / totalContrib) * 100) : 0;

  const stats = [
    {
      label: "Ảnh chờ duyệt",
      value: String(pending),
      sub: "Mục tiêu: xử lý trong 24h",
      accent: "tertiary" as const,
      icon: "hourglass_top",
    },
    {
      label: "Ảnh đã vào dataset",
      value: String(approved),
      sub: "Đã duyệt & gán nhãn",
      accent: "primary" as const,
      icon: "dataset",
    },
    {
      label: "Người dùng",
      value: String(users),
      sub: "Tổng thiết bị/tài khoản",
      accent: "secondary" as const,
      icon: "group",
    },
    {
      label: "Tỷ lệ duyệt",
      value: `${approvalRate}%`,
      sub: "Ảnh hợp lệ / tổng gửi",
      accent: "primary" as const,
      icon: "task_alt",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-headline-lg text-on-surface">Tổng quan</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatTile key={stat.label} {...stat} />
        ))}
      </div>
      <ReviewQueue />
    </div>
  );
}
