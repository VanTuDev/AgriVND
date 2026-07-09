"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { diseaseLabels } from "@/lib/mock-data";

interface PendingItem {
  id: string;
  cropType: string;
  farmer: string;
  createdAt: string;
  imageUrl: string;
}

const cropVi: Record<string, string> = {
  RICE: "Lúa",
  COFFEE: "Cà phê",
  DURIAN: "Sầu riêng",
};

export function ReviewQueue() {
  const [items, setItems] = useState<PendingItem[] | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [reviewed, setReviewed] = useState(0);

  async function load() {
    const res = await fetch("/api/admin/contributions");
    const data = await res.json();
    setItems(data.items ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function review(id: string, decision: "APPROVED" | "REJECTED") {
    setBusy((b) => ({ ...b, [id]: true }));
    try {
      const res = await fetch(`/api/admin/contributions/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, label: labels[id] ?? null }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error ?? "Không xử lý được.");
        return;
      }
      setItems((prev) => (prev ? prev.filter((it) => it.id !== id) : prev));
      setReviewed((n) => n + 1);
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  if (items === null) {
    return (
      <div className="flex items-center gap-2 text-on-surface-variant">
        <MaterialIcon name="progress_activity" className="animate-spin text-[20px]" /> Đang tải hàng chờ…
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-headline-md text-on-surface">
          Hàng chờ duyệt ảnh ({items.length})
        </h2>
        <span className="text-sm text-on-surface-variant">
          Đã xử lý phiên này: {reviewed}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-outline-variant p-8 text-center text-on-surface-variant">
          Chưa có ảnh nào chờ duyệt.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={`Ảnh đóng góp từ ${item.farmer}`}
                className="aspect-[4/3] w-full bg-surface-container object-cover"
              />
              <div className="space-y-3 p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-on-surface">
                    {cropVi[item.cropType] ?? item.cropType}
                  </span>
                  <span className="text-on-surface-variant">
                    {item.farmer} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <select
                  className="h-10 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-2 text-sm text-on-surface"
                  value={labels[item.id] ?? ""}
                  onChange={(e) =>
                    setLabels((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                >
                  <option value="">— Gán nhãn bệnh —</option>
                  {diseaseLabels.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <Button
                    className="flex-1 bg-primary text-on-primary hover:bg-primary/90"
                    disabled={!labels[item.id] || busy[item.id]}
                    onClick={() => review(item.id, "APPROVED")}
                  >
                    <MaterialIcon name="check_circle" filled className="mr-1 text-[18px]" /> Duyệt +20đ
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-error text-error hover:bg-error-container/50"
                    disabled={busy[item.id]}
                    onClick={() => review(item.id, "REJECTED")}
                  >
                    <MaterialIcon name="cancel" filled className="mr-1 text-[18px]" /> Từ chối
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
