"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClockCounterClockwise,
  Gift,
  House,
  type Icon,
  ScanSmiley,
  TestTube,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const leftTabs = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/soil", label: "Đất", icon: TestTube },
] as const;

const rightTabs = [
  { href: "/history", label: "Lịch sử", icon: ClockCounterClockwise },
  { href: "/rewards", label: "Đổi quà", icon: Gift },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const scanActive = isActive("/scan");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 h-20 border-t border-outline-variant bg-surface-container-lowest pb-[env(safe-area-inset-bottom)]">
      <div className="relative mx-auto flex h-full max-w-md items-center px-2">
        <div className="flex flex-1 items-center justify-evenly">
          {leftTabs.map(({ href, label, icon: Icon }) => (
            <NavTab key={href} href={href} label={label} icon={Icon} active={isActive(href)} />
          ))}
        </div>

        {/* Fixed clearance so the FAB never crowds the tabs beside it. */}
        <div className="w-20 shrink-0" aria-hidden />

        <div className="flex flex-1 items-center justify-evenly">
          {rightTabs.map(({ href, label, icon: Icon }) => (
            <NavTab key={href} href={href} label={label} icon={Icon} active={isActive(href)} />
          ))}
        </div>

        {/* Quét lá — the app's core action, elevated as a native-style
            center FAB overlapping the nav bar's top edge. */}
        <Link
          href="/scan"
          aria-label="Quét lá"
          className={cn(
            "absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 transition-transform duration-150 active:scale-90"
          )}
        >
          <span
            className={cn(
              "flex size-16 items-center justify-center rounded-full shadow-elevation-3 ring-4 ring-surface-container-lowest transition-colors",
              scanActive ? "bg-accent" : "bg-primary"
            )}
          >
            <ScanSmiley weight="fill" className="size-8 text-white" />
          </span>
          <span className="font-label-lg text-label-lg text-primary">Quét lá</span>
        </Link>
      </div>
    </nav>
  );
}

function NavTab({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: Icon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 rounded-xl px-4 py-1 transition-transform duration-150 active:scale-90",
        active ? "text-primary" : "text-on-surface-variant"
      )}
    >
      <Icon weight={active ? "fill" : "regular"} className="size-6" />
      <span className="font-label-lg text-label-lg mt-1">{label}</span>
    </Link>
  );
}
