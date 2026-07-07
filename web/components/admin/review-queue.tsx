"use client";

import { useEffect, useState } from "react";
import { CheckCircle, CircleNotch, XCircle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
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
      <div className="flex items-center gap-2 text-muted-foreground">
        <CircleNotch className="size-5 animate-spin" /> Đang tải hàng chờ…
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">
          Hàng chờ duyệt ảnh ({items.length})
        </h2>
        <span className="text-sm text-muted-foreground">
          Đã xử lý phiên này: {reviewed}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          🎉 Chưa có ảnh nào chờ duyệt.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-border bg-card shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={`Ảnh đóng góp từ ${item.farmer}`}
                className="aspect-[4/3] w-full bg-muted object-cover"
              />
              <div className="space-y-3 p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">
                    {cropVi[item.cropType] ?? item.cropType}
                  </span>
                  <span className="text-muted-foreground">
                    {item.farmer} ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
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
                    className="flex-1"
                    disabled={!labels[item.id] || busy[item.id]}
                    onClick={() => review(item.id, "APPROVED")}
                  >
                    <CheckCircle weight="fill" className="mr-1 !size-4" /> Duyệt +20đ
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={busy[item.id]}
                    onClick={() => review(item.id, "REJECTED")}
                  >
                    <XCircle weight="fill" className="mr-1 !size-4" /> Từ chối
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
