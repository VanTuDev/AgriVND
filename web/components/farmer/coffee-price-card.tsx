import { CoffeeBean, TrendDown, TrendUp } from "@phosphor-icons/react/dist/ssr";

import { coffeePriceDataset } from "@/lib/coffee-price-data";
import { timeAgo } from "@/lib/utils";

export async function CoffeePriceCard() {
  const latestPoint = coffeePriceDataset[0];
  const previousPoint = coffeePriceDataset[1];

  if (!latestPoint) return null;

  const latest = {
    priceVnd: latestPoint.priceVnd,
    createdAt: new Date(`${latestPoint.date}T08:30:00Z`),
  };
  const previous = previousPoint
    ? {
        priceVnd: previousPoint.priceVnd,
        createdAt: new Date(`${previousPoint.date}T08:30:00Z`),
      }
    : null;

  const delta = previous ? latest.priceVnd - previous.priceVnd : 0;
  const percent = previous ? Math.round((delta / previous.priceVnd) * 1000) / 10 : 0;

  return (
    <div className="gradient-accent-tint flex items-center gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-md shadow-elevation-1">
      <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent shadow-elevation-1">
        <CoffeeBean weight="fill" className="size-7 text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-label-lg text-label-lg text-on-surface-variant">
          Giá cà phê hôm nay
        </p>
        <div className="flex items-baseline gap-2">
          <span className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface">
            {latest.priceVnd.toLocaleString("vi-VN")}
          </span>
          <span className="font-body-md text-body-md text-on-surface-variant">đ/kg</span>
        </div>
        <div className="mt-0.5 flex items-center gap-3">
          {previous && delta !== 0 && (
            <span
              className={
                "inline-flex items-center gap-1 font-label-lg text-label-lg " +
                (delta > 0 ? "text-primary" : "text-error")
              }
            >
              {delta > 0 ? (
                <TrendUp weight="bold" className="size-4" />
              ) : (
                <TrendDown weight="bold" className="size-4" />
              )}
              {delta > 0 ? "+" : ""}
              {delta.toLocaleString("vi-VN")}đ ({percent > 0 ? "+" : ""}
              {percent}%)
            </span>
          )}
          <span className="font-label-lg text-label-lg text-on-surface-variant">
            Cập nhật {timeAgo(latest.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
