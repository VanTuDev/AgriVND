"use client";

import { Phone, Star, UserCircle } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { experts, formatVND } from "@/lib/mock-data";

export default function ExpertsPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pt-6">
      <h1 className="text-2xl font-bold text-primary">Hỏi chuyên gia</h1>
      <p className="text-sm text-muted-foreground">
        Ca bệnh phức tạp? Gọi video trực tiếp với kỹ sư nông nghiệp.
      </p>
      <ul className="space-y-3">
        {experts.map((expert) => (
          <li
            key={expert.id}
            className="rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <UserCircle
                weight="duotone"
                className="size-12 shrink-0 text-primary"
              />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{expert.name}</p>
                <p className="text-sm text-muted-foreground">
                  {expert.specialty} · {expert.region}
                </p>
              </div>
              <span className="flex items-center gap-1 text-sm font-bold text-accent">
                <Star weight="fill" className="size-4" /> {expert.rating}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="font-bold text-primary">
                {formatVND(expert.pricePerCall)}/cuộc gọi
              </span>
              <Button
                size="lg"
                className="h-12 rounded-xl"
                onClick={() =>
                  alert("Đặt lịch chuyên gia sẽ mở ở giai đoạn sau!")
                }
              >
                <Phone weight="fill" className="mr-2 !size-4" /> Đặt lịch
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
