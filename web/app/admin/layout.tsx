import Link from "next/link";
import { adminNavItems } from "@/lib/admin-nav";

// Admin dashboard layout (Section 5.1 Readme): sidebar navigation.
// Lives at a real /admin path segment (not a route group) so it doesn't
// collide with the farmer app's top-level routes (e.g. both would
// otherwise resolve "/experts" to two different pages).
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="w-56 shrink-0 border-r border-border p-4">
        <div className="mb-6 text-lg font-bold">AgriViet Admin</div>
        <nav className="flex flex-col gap-1">
          {adminNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
