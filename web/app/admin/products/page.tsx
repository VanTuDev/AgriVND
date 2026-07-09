import { DataTable } from "@/components/admin/data-table";
import { ItemIcon } from "@/components/item-icon";
import { formatVND, products } from "@/lib/mock-data";

export default function AdminProductsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-headline-lg text-on-surface">Sản phẩm</h1>
      <DataTable
        headers={["Tên sản phẩm", "Đơn vị", "Giá bán", "Trị bệnh"]}
        rows={products.map((p) => [
          <span key="name" className="flex items-center gap-3">
            <ItemIcon name={p.icon} className="size-9 rounded-lg [&>svg]:size-5" />
            {p.name}
          </span>,
          p.unit,
          formatVND(p.price),
          p.forDiseases.join(", ") || "—",
        ])}
      />
    </div>
  );
}
