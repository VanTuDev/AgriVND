"use client";

import { useEffect, useState } from "react";
import { CircleNotch, Database, DownloadSimple } from "@phosphor-icons/react";

import { StatTile } from "@/components/admin/stat-tile";

interface DatasetItem {
  id: string;
  cropType: string;
  label: string | null;
  reviewedAt: string | null;
  imageUrl: string;
}

interface DatasetResponse {
  total: number;
  distribution: { label: string; count: number }[];
  items: DatasetItem[];
}

export default function AdminDatasetPage() {
  const [data, setData] = useState<DatasetResponse | null>(null);

  useEffect(() => {
    fetch("/api/admin/dataset")
      .then((r) => r.json())
      .then(setData);
  }, []);

  function exportJson() {
    if (!data) return;
    const rows = data.items.map((it) => ({
      id: it.id,
      crop: it.cropType,
      label: it.label,
      image_url: it.imageUrl,
    }));
    const blob = new Blob([JSON.stringify(rows, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agriviet-dataset-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!data) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <CircleNotch className="size-5 animate-spin" /> Đang tải dataset…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Database weight="duotone" className="size-6 text-green-700" />
          Kho dữ liệu đã duyệt
        </h1>
        <button
          onClick={exportJson}
          disabled={data.total === 0}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <DownloadSimple weight="bold" className="size-4" /> Xuất JSON
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Tổng ảnh trong dataset" value={String(data.total)} />
        {data.distribution.slice(0, 3).map((d) => (
          <StatTile key={d.label} label={d.label} value={String(d.count)} />
        ))}
      </div>

      {data.items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          Chưa có ảnh nào được duyệt. Duyệt ảnh ở tab Tổng quan để đưa vào dataset.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
          {data.items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-border bg-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.label ?? ""}
                className="aspect-square w-full bg-muted object-cover"
              />
              <p className="truncate p-2 text-xs font-medium" title={item.label ?? ""}>
                {item.label}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
