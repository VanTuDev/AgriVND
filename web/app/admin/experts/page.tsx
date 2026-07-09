import { DataTable } from "@/components/admin/data-table";
import { experts, formatVND } from "@/lib/mock-data";

export default function AdminExpertsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-headline-lg text-on-surface">Chuyên gia</h1>
      <DataTable
        headers={["Họ tên", "Chuyên môn", "Khu vực", "Phí/cuộc gọi", "Đánh giá"]}
        rows={experts.map((e) => [
          e.name,
          e.specialty,
          e.region,
          formatVND(e.pricePerCall),
          `⭐ ${e.rating}`,
        ])}
      />
    </div>
  );
}
