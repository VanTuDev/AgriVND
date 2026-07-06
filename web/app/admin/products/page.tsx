import { DataTable } from "@/components/admin/data-table";
import { formatVND, products } from "@/lib/mock-data";

export default function AdminProductsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Sản phẩm</h1>
      <DataTable
        headers={["Tên sản phẩm", "Đơn vị", "Giá bán", "Trị bệnh"]}
        rows={products.map((p) => [
          `${p.emoji} ${p.name}`,
          p.unit,
          formatVND(p.price),
          p.forDiseases.join(", ") || "—",
        ])}
      />
    </div>
  );
}
