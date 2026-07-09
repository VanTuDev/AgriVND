"use client";

import { useEffect, useState } from "react";

import { StatTile } from "@/components/admin/stat-tile";
import { MaterialIcon } from "@/components/ui/material-icon";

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
      <div className="flex items-center gap-2 text-on-surface-variant">
        <MaterialIcon name="progress_activity" className="animate-spin text-[20px]" /> Đang tải dataset…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-headline-lg text-on-surface">
          <MaterialIcon name="dataset" filled className="text-primary text-[26px]" />
          Kho dữ liệu đã duyệt
        </h1>
        <button
          onClick={exportJson}
          disabled={data.total === 0}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary disabled:opacity-50"
        >
          <MaterialIcon name="download" className="text-[18px]" /> Xuất JSON
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Tổng ảnh trong dataset" value={String(data.total)} accent="primary" icon="dataset" />
        {data.distribution.slice(0, 3).map((d) => (
          <StatTile key={d.label} label={d.label} value={String(d.count)} accent="secondary" />
        ))}
      </div>

      {data.items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-outline-variant p-8 text-center text-on-surface-variant">
          Chưa có ảnh nào được duyệt. Duyệt ảnh ở tab Tổng quan để đưa vào dataset.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
          {data.items.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.label ?? ""}
                className="aspect-square w-full bg-surface-container object-cover"
              />
              <p className="truncate p-2 text-xs font-medium text-on-surface" title={item.label ?? ""}>
                {item.label}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
