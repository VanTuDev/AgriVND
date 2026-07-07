"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  Leaf,
  Package,
  SquaresFour,
  Truck,
  UserSound,
  UsersThree,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/dashboard", label: "Tổng quan", icon: SquaresFour },
  { href: "/admin/dataset", label: "Kho dữ liệu", icon: Database },
  { href: "/admin/orders", label: "Đơn hàng", icon: Truck },
  { href: "/admin/products", label: "Sản phẩm", icon: Package },
  { href: "/admin/experts", label: "Chuyên gia", icon: UserSound },
  { href: "/admin/users", label: "Người dùng", icon: UsersThree },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border p-4">
      <div className="mb-6 flex items-center gap-2 px-2 text-lg font-bold">
        <Leaf weight="duotone" className="size-6 text-green-700" />
        AgriViet Admin
      </div>
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              <Icon weight={active ? "fill" : "regular"} className="size-5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
