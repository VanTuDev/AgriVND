"use client";

import { useEffect, useState } from "react";
import { Medal } from "@phosphor-icons/react";

import { ItemIcon } from "@/components/item-icon";
import { Button } from "@/components/ui/button";
import { getPoints } from "@/lib/history";
import { rewards } from "@/lib/mock-data";

export default function RewardsPage() {
  const [points, setPoints] = useState<number | null>(null);

  useEffect(() => {
    setPoints(getPoints());
  }, []);

  if (points === null) return null;

  return (
    <div className="mx-auto max-w-md space-y-5 px-4 pt-6">
      <div className="rounded-2xl bg-primary p-6 text-center text-primary-foreground shadow-md">
        <Medal weight="duotone" className="mx-auto mb-2 size-12" />
        <p className="text-lg">Điểm của bác</p>
        <p className="text-5xl font-bold">{points}</p>
        <p className="mt-2 text-sm opacity-90">
          Mỗi lần quét lá được cộng 10 điểm. Ảnh được duyệt vào kho dữ liệu
          cộng thêm 20 điểm.
        </p>
      </div>

      <h2 className="text-xl font-bold text-primary">Đổi quà</h2>
      <ul className="space-y-3">
        {rewards.map((reward) => {
          const canRedeem = points >= reward.points;
          return (
            <li
              key={reward.id}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <ItemIcon name={reward.icon} />
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-tight">{reward.name}</p>
                <p className="text-sm text-muted-foreground">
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

      <p className="pb-4 text-center text-sm text-muted-foreground">
        Chương trình đổi quà đang thử nghiệm tại Đà Nẵng và miền Trung.
      </p>
    </div>
  );
}
