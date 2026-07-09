"use client";

import { useEffect, useState } from "react";

import { ItemIcon } from "@/components/item-icon";
import { Button } from "@/components/ui/button";
import { MaterialIcon } from "@/components/ui/material-icon";
import { getPoints } from "@/lib/history";
import { rewards } from "@/lib/mock-data";

export default function RewardsPage() {
  const [points, setPoints] = useState<number | null>(null);

  useEffect(() => {
    setPoints(getPoints());
  }, []);

  if (points === null) return null;

  return (
    <div className="mx-auto max-w-md space-y-5 px-container-margin pt-6">
      <div className="rounded-xl bg-primary p-6 text-center text-on-primary shadow-lg">
        <MaterialIcon name="stars" filled className="mx-auto mb-2 text-[48px]" />
        <p className="font-body-lg text-body-lg">Điểm của bác</p>
        <p className="font-headline-lg text-headline-lg">{points}</p>
        <p className="mt-2 font-body-md text-body-md opacity-90">
          Mỗi lần quét lá được cộng 10 điểm. Ảnh được duyệt vào kho dữ liệu
          cộng thêm 20 điểm.
        </p>
      </div>

      <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">
        Đổi quà
      </h2>
      <ul className="space-y-3">
        {rewards.map((reward) => {
          const canRedeem = points >= reward.points;
          return (
            <li
              key={reward.id}
              className="flex items-center gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <ItemIcon name={reward.icon} />
              <div className="min-w-0 flex-1">
                <p className="font-body-lg text-body-lg font-bold leading-tight text-on-surface">
                  {reward.name}
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {reward.points} điểm
                </p>
              </div>
              <Button
                size="lg"
                disabled={!canRedeem}
                className="h-12 rounded-xl px-4"
                onClick={() => alert("Đổi quà sẽ mở ở giai đoạn sau!")}
              >
                {canRedeem ? "Đổi" : "Chưa đủ"}
              </Button>
            </li>
          );
        })}
      </ul>

      <p className="pb-4 text-center font-body-md text-body-md text-on-surface-variant">
        Chương trình đổi quà đang thử nghiệm tại Đà Nẵng và miền Trung.
      </p>
    </div>
  );
}
