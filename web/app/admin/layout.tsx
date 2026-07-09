import { AdminSidebar } from "@/components/admin/sidebar";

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
    <div className="flex min-h-screen bg-surface text-on-surface">
      <AdminSidebar />
      <main className="flex-1 p-6 lg:p-8">{children}</main>
    </div>
  );
}
