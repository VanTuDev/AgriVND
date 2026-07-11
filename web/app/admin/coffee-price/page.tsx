"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";

interface PriceItem {
  id: string;
  priceVnd: number;
  setBy: string | null;
  createdAt: string;
}

export default function AdminCoffeePricePage() {
  const [items, setItems] = useState<PriceItem[] | null>(null);
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/coffee-price");
    const data = await res.json();
    setItems(data.items ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit() {
    const priceVnd = Number(input.replace(/[^\d]/g, ""));
    if (!priceVnd || priceVnd <= 0) {
      setError("Nhập giá hợp lệ (VNĐ/kg).");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coffee-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceVnd }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Không lưu được giá.");
        return;
      }
      setInput("");
      setItems((prev) => [data.item, ...(prev ?? [])]);
    } finally {
      setSaving(false);
    }
  }

  const current = items?.[0];

  return (
    <div className="space-y-6">
      <h1 className="text-headline-lg text-on-surface">Giá cà phê hôm nay</h1>

      <div className="max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest p-6">
        <p className="mb-1 text-sm text-on-surface-variant">Giá hiện tại đang hiển thị cho nông dân</p>
        <p className="mb-4 text-3xl font-bold text-primary">
          {current ? `${current.priceVnd.toLocaleString("vi-VN")} đ/kg` : "Chưa có giá"}
        </p>

        <label className="mb-1 block text-sm font-medium text-on-surface">
          Cập nhật giá mới (VNĐ/kg)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Vd: 98200"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-10 flex-1 rounded-md border border-outline-variant bg-surface-container-lowest px-3 text-on-surface"
          />
          <Button onClick={submit} disabled={saving}>
            {saving ? (
              <MaterialIcon name="progress_activity" className="animate-spin text-[18px]" />
            ) : (
              "Lưu"
            )}
          </Button>
        </div>
        {error && <p className="mt-2 text-sm text-error">{error}</p>}
      </div>

      <section>
        <h2 className="mb-3 text-headline-md text-on-surface">Lịch sử cập nhật</h2>
        {items === null ? (
          <p className="text-on-surface-variant">Đang tải…</p>
        ) : items.length === 0 ? (
          <p className="text-on-surface-variant">Chưa có lần cập nhật nào.</p>
        ) : (
          <ul className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface-container-lowest">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between px-4 py-3">
                <span className="font-medium text-on-surface">
                  {item.priceVnd.toLocaleString("vi-VN")} đ/kg
                </span>
                <span className="text-sm text-on-surface-variant">
                  {new Date(item.createdAt).toLocaleString("vi-VN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
