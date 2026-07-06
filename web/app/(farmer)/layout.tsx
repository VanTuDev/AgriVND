import { BottomNav } from "@/components/farmer/bottom-nav";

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
      <main className="flex-1 pb-28">{children}</main>
      <BottomNav />
    </div>
  );
}
