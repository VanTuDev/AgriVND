"use client";

import { useState } from "react";
import { CheckCircle, XCircle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  diseaseLabels,
  leafPlaceholder,
  pendingContributions,
} from "@/lib/mock-data";

type Decision = "APPROVED" | "REJECTED";

export function ReviewQueue() {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [labels, setLabels] = useState<Record<string, string>>({});

  const pending = pendingContributions.filter((c) => !decisions[c.id]);
  const reviewed = pendingContributions.length - pending.length;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">
          Hàng chờ duyệt ảnh ({pending.length})
        </h2>
        <span className="text-sm text-muted-foreground">
          Đã xử lý phiên này: {reviewed}
        </span>
      </div>

      {pending.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">
          🎉 Đã duyệt hết ảnh trong hàng chờ.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pending.map((item) => (
            <li
              key={item.id}
              className="overflow-hidden rounded-lg border border-border bg-card shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={leafPlaceholder(item.hue)}
                alt={`Ảnh đóng góp từ ${item.farmer}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="space-y-3 p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{item.crop}</span>
                  <span className="text-muted-foreground">
                    {item.farmer} · {item.submittedAt}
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
                    disabled={!labels[item.id]}
                    onClick={() =>
                      setDecisions((prev) => ({
                        ...prev,
                        [item.id]: "APPROVED",
                      }))
                    }
                  >
                    <CheckCircle weight="fill" className="mr-1 !size-4" /> Duyệt +20đ
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() =>
                      setDecisions((prev) => ({
                        ...prev,
                        [item.id]: "REJECTED",
                      }))
                    }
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
