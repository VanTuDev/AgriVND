import { DataTable } from "@/components/admin/data-table";
import { mockUsers } from "@/lib/mock-data";

export default function AdminUsersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-headline-lg text-on-surface">Người dùng</h1>
      <DataTable
        headers={["Số điện thoại", "Họ tên", "Tỉnh/thành", "Điểm", "Lượt quét"]}
        rows={mockUsers.map((u) => [
          u.phone,
          u.name,
          u.province,
          u.points,
          u.scans,
        ])}
      />
    </div>
  );
}
