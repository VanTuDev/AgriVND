"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/material-icon";

const tabs = [
  { href: "/", label: "Trang chủ", icon: "home" },
  { href: "/scan", label: "Quét lá", icon: "document_scanner" },
  { href: "/soil", label: "Đất", icon: "mood" },
  { href: "/history", label: "Lịch sử", icon: "history" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex h-20 items-center justify-around border-t border-outline-variant bg-surface-container-lowest px-4 pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ href, label, icon }) => {
        const active =
          href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1 transition-transform duration-200 active:scale-90",
              active
                ? "bg-primary-container text-on-primary-container"
                : "text-on-surface-variant"
            )}
          >
            <MaterialIcon name={icon} filled={active} className="text-[24px]" />
            <span className="font-label-lg text-label-lg mt-1">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
