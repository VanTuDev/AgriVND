"use client";

import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/ui/material-icon";

// Header thống nhất cho các trang con: nút quay lại to + tiêu đề rõ.
// Người lớn tuổi cần đường lui rõ ràng trên mọi màn hình.
export function PageHeader({
  title,
  onBack,
}: {
  title: string;
  onBack?: () => void;
}) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full items-center border-b border-outline-variant bg-background px-container-margin">
      <button
        onClick={onBack ?? (() => router.back())}
        aria-label="Quay lại"
        className="mr-4 flex size-12 shrink-0 items-center justify-center rounded-full text-primary transition-colors duration-150 hover:bg-surface-container active:scale-95"
      >
        <MaterialIcon name="arrow_back" className="text-[24px]" />
      </button>
      <h1 className="font-headline-md-mobile text-headline-md-mobile flex-1 font-bold text-primary">
        {title}
      </h1>
    </header>
  );
}
