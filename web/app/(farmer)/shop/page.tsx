"use client";

import { ItemIcon } from "@/components/item-icon";
import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { formatVND, products } from "@/lib/mock-data";

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-container-margin pt-6">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
        Vật tư nông nghiệp
      </h1>
      <p className="font-body-md text-body-md text-on-surface-variant">
        Sản phẩm được đề xuất theo kết quả chẩn đoán của bác.
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {products.map((product) => (
          <li
            key={product.id}
            className="flex flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
          >
            <ItemIcon name={product.icon} />
            <p className="mt-3 flex-1 font-body-md text-body-md font-bold leading-snug text-on-surface">
              {product.name}
            </p>
            <p className="mt-1 font-label-lg text-label-lg text-on-surface-variant">
              {product.unit}
            </p>
            <p className="mt-1 font-bold text-primary">{formatVND(product.price)}</p>
            <Button
              size="sm"
              className="mt-2 h-10 w-full rounded-xl"
              onClick={() =>
                alert("Giỏ hàng & thanh toán VNPAY sẽ mở ở giai đoạn sau!")
              }
            >
              <MaterialIcon name="shopping_cart" className="mr-1 text-[16px]" /> Mua
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
