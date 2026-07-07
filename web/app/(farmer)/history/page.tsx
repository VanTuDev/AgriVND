"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, ImageBroken } from "@phosphor-icons/react";

import { SeverityBadge } from "@/components/farmer/severity-badge";
import { Button } from "@/components/ui/button";
import { getHistory, type ScanRecord } from "@/lib/history";
import { crops } from "@/lib/mock-data";

function cropName(id: string): string {
  return crops.find((c) => c.id === id)?.name ?? id;
}

export default function HistoryPage() {
  const [records, setRecords] = useState<ScanRecord[] | null>(null);

  useEffect(() => {
    setRecords(getHistory());
  }, []);

  if (records === null) return null;

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-6 pt-20 text-center">
        <ImageBroken weight="duotone" className="size-20 text-muted-foreground" />
        <h1 className="text-2xl font-bold text-primary">Chưa có lần quét nào</h1>
        <p className="text-muted-foreground">
          Quét chiếc lá đầu tiên để bắt đầu theo dõi vườn của bác.
        </p>
        <Button asChild size="lg" className="h-14 rounded-2xl px-8 text-lg font-bold">
          <Link href="/scan">
            <Camera weight="fill" className="mr-2 !size-5" /> Quét ngay
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold text-primary">Lịch sử quét</h1>
      <ul className="space-y-3">
        {records.map((record) => (
          <li
            key={record.id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm"
          >
            {record.thumbnail ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={record.thumbnail}
                alt=""
                className="size-16 shrink-0 rounded-xl border border-border object-cover"
              />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-border bg-muted">
                <ImageBroken weight="duotone" className="size-8 text-muted-foreground" />
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate font-bold leading-tight">
                {record.diseaseName}
              </p>
              <p className="text-sm text-muted-foreground">
                {cropName(record.crop)} ·{" "}
                {new Date(record.scannedAt).toLocaleDateString("vi-VN")} ·{" "}
                {Math.round(record.confidence * 100)}%
              </p>
              <SeverityBadge severity={record.severity} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
