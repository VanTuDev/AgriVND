"use client";

import { ShoppingCart } from "@phosphor-icons/react";

import { ItemIcon } from "@/components/item-icon";
import { Button } from "@/components/ui/button";
import { formatVND, products } from "@/lib/mock-data";

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold text-primary">Vật tư nông nghiệp</h1>
      <p className="text-sm text-muted-foreground">
        Sản phẩm được đề xuất theo kết quả chẩn đoán của bác.
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {products.map((product) => (
          <li
            key={product.id}
            className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <ItemIcon name={product.icon} />
            <p className="mt-3 flex-1 text-sm font-bold leading-snug">
              {product.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{product.unit}</p>
            <p className="mt-1 font-bold text-primary">
              {formatVND(product.price)}
            </p>
            <Button
              size="sm"
              className="mt-2 h-10 w-full rounded-xl"
              onClick={() =>
                alert("Giỏ hàng & thanh toán VNPAY sẽ mở ở giai đoạn sau!")
              }
            >
              <ShoppingCart weight="fill" className="mr-1 !size-4" /> Mua
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
