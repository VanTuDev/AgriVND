"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  ClockCounterClockwise,
  Flask,
  House,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/scan", label: "Quét lá", icon: Camera },
  { href: "/soil", label: "Đất", icon: Flask },
  { href: "/history", label: "Lịch sử", icon: ClockCounterClockwise },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-xs font-semibold",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon weight={active ? "fill" : "regular"} className="size-7" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
