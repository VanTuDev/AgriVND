"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { MaterialIcon } from "@/components/ui/material-icon";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/dashboard", label: "Tổng quan", icon: "dashboard" },
  { href: "/admin/dataset", label: "Kho dữ liệu", icon: "dataset" },
  { href: "/admin/coffee-price", label: "Giá cà phê", icon: "payments" },
  { href: "/admin/orders", label: "Đơn hàng", icon: "local_shipping" },
  { href: "/admin/products", label: "Sản phẩm", icon: "inventory_2" },
  { href: "/admin/experts", label: "Chuyên gia", icon: "biotech" },
  { href: "/admin/users", label: "Người dùng", icon: "group" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-outline-variant bg-surface-container-lowest p-4">
      <div className="mb-6 flex items-center gap-2 px-2 py-2 text-headline-md text-on-surface">
        <Image src="/logo-circle.png" alt="" width={28} height={28} className="size-7" />
        AgriViet Admin
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-body-md font-medium transition-colors",
                active
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              )}
            >
              <MaterialIcon name={icon} filled={active} className="text-[20px]" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
