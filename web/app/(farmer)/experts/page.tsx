"use client";

import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { experts, formatVND } from "@/lib/mock-data";

export default function ExpertsPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-container-margin pt-6">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
        Hỏi chuyên gia
      </h1>
      <p className="font-body-md text-body-md text-on-surface-variant">
        Ca bệnh phức tạp? Gọi video trực tiếp với kỹ sư nông nghiệp.
      </p>
      <ul className="space-y-3">
        {experts.map((expert) => (
          <li
            key={expert.id}
            className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
          >
            <div className="flex items-start gap-3">
              <MaterialIcon
                name="account_circle"
                className="shrink-0 text-[48px] text-primary"
              />
              <div className="min-w-0 flex-1">
                <p className="font-body-lg text-body-lg font-bold text-on-surface">
                  {expert.name}
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {expert.specialty} · {expert.region}
                </p>
              </div>
              <span className="flex items-center gap-1 font-label-lg text-label-lg text-tertiary">
                <MaterialIcon name="star" filled className="text-[16px]" /> {expert.rating}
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
                <MaterialIcon name="call" filled className="mr-2 text-[16px]" /> Đặt lịch
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
