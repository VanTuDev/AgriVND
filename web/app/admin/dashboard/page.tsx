import { ReviewQueue } from "@/components/admin/review-queue";
import { StatTile } from "@/components/admin/stat-tile";

// Số liệu mock — thay bằng query Prisma khi nối database.
const stats = [
  { label: "Lượt quét hôm nay", value: "128", sub: "+18% so với hôm qua" },
  { label: "Ảnh chờ duyệt", value: "5", sub: "Mục tiêu: xử lý trong 24h" },
  { label: "Người dùng hoạt động", value: "342", sub: "7 ngày gần nhất" },
  { label: "Tỷ lệ gọi LLM fallback", value: "12%", sub: "Confidence < 70%" },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Tổng quan</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatTile key={stat.label} {...stat} />
        ))}
      </div>
      <ReviewQueue />
    </div>
  );
}
