import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/admin/data-table";
import { formatVND, mockOrders } from "@/lib/mock-data";

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: "Chờ thanh toán",
    className: "border-transparent bg-tertiary-container text-on-tertiary-container",
  },
  PAID: {
    label: "Đã thanh toán",
    className: "border-transparent bg-primary-container text-on-primary-container",
  },
  SHIPPED: {
    label: "Đang giao",
    className: "border-transparent bg-secondary-container text-on-secondary-container",
  },
  COMPLETED: {
    label: "Hoàn tất",
    className: "border-transparent bg-primary-container text-on-primary-container",
  },
};

export default function AdminOrdersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-headline-lg text-on-surface">Đơn hàng</h1>
      <DataTable
        headers={["Mã đơn", "Khách hàng", "Tổng tiền", "Trạng thái", "Ngày"]}
        rows={mockOrders.map((order) => [
          order.id,
          order.customer,
          formatVND(order.total),
          <Badge key="s" className={statusConfig[order.status].className}>
            {statusConfig[order.status].label}
          </Badge>,
          order.date,
        ])}
      />
    </div>
  );
}
