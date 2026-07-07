"use client";

import { useRouter } from "next/navigation";
import { CaretLeft } from "@phosphor-icons/react";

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
    <header className="mb-4 flex items-center gap-2">
      <button
        onClick={onBack ?? (() => router.back())}
        aria-label="Quay lại"
        className="flex size-12 shrink-0 items-center justify-center rounded-full text-primary active:bg-secondary"
      >
        <CaretLeft weight="bold" className="size-7" />
      </button>
      <h1 className="flex-1 text-xl font-bold leading-tight text-primary">
        {title}
      </h1>
    </header>
  );
}
