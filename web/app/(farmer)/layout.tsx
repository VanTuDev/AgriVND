import Link from "next/link";
import { farmerNavItems } from "@/lib/farmer-nav";

// Farmer-facing layout (Section 5.1 Readme): tối giản, chống chói,
// font lớn, tối đa 2 hành động mỗi màn hình. Bottom nav vì phần lớn
// người dùng thao tác bằng một tay ngoài đồng/rẫy.
export default function FarmerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="farmer-theme flex min-h-screen flex-col bg-background text-foreground">
      <main className="flex-1 pb-24">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 gap-1 border-t border-border bg-card px-1 py-2 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        {farmerNavItems.slice(0, 4).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-md px-1 text-center text-sm font-medium text-foreground active:bg-secondary"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
