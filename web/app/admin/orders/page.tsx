import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/admin/data-table";
import { formatVND, mockOrders } from "@/lib/mock-data";

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  PENDING: { label: "Chờ thanh toán", variant: "outline" },
  PAID: { label: "Đã thanh toán", variant: "default" },
  SHIPPED: { label: "Đang giao", variant: "secondary" },
  COMPLETED: { label: "Hoàn tất", variant: "secondary" },
};

export default function AdminOrdersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Đơn hàng</h1>
      <DataTable
        headers={["Mã đơn", "Khách hàng", "Tổng tiền", "Trạng thái", "Ngày"]}
        rows={mockOrders.map((order) => [
          order.id,
          order.customer,
          formatVND(order.total),
          <Badge key="s" variant={statusConfig[order.status].variant}>
            {statusConfig[order.status].label}
          </Badge>,
          order.date,
        ])}
      />
    </div>
  );
}
