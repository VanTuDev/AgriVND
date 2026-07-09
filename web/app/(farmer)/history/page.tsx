"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { SeverityBadge } from "@/components/farmer/severity-badge";
import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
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
      <div className="flex flex-col items-center gap-4 px-container-margin pt-20 text-center">
        <MaterialIcon name="image_not_supported" className="text-[80px] text-on-surface-variant" />
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
          Chưa có lần quét nào
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Quét chiếc lá đầu tiên để bắt đầu theo dõi vườn của bác.
        </p>
        <Button asChild size="lg" className="h-14 rounded-xl px-8 font-bold">
          <Link href="/scan">
            <MaterialIcon name="document_scanner" className="mr-2" /> Quét ngay
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4 px-container-margin pt-6">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
        Lịch sử quét
      </h1>
      <ul className="space-y-3">
        {records.map((record) => (
          <li
            key={record.id}
            className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
          >
            {record.thumbnail ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={record.thumbnail}
                alt=""
                className="size-16 shrink-0 rounded-lg border border-outline-variant object-cover"
              />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-outline-variant bg-surface-container">
                <MaterialIcon name="image_not_supported" className="text-on-surface-variant" />
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate font-body-lg text-body-lg font-bold leading-tight text-on-surface">
                {record.diseaseName}
              </p>
              <p className="font-body-md text-body-md text-on-surface-variant">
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
