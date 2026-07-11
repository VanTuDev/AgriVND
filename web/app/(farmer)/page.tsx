import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  Bell,
  CaretRight,
  ChartLineUp,
  Images,
  ShoppingCart,
  UserCircle,
} from "@phosphor-icons/react/dist/ssr";

import { Skeleton } from "@/components/ui/skeleton";
import { CoffeePriceCard } from "@/components/farmer/coffee-price-card";
import { WeatherCard } from "@/components/farmer/weather-card";

// Mục ít dùng hơn, đặt cuối trang theo yêu cầu — không loại bỏ, chỉ
// giảm độ ưu tiên thị giác so với thời tiết/góp ảnh/giá cà phê.
const secondaryLinks = [
  { href: "/shop", label: "Mua vật tư", icon: ShoppingCart, bg: "bg-primary-fixed", fg: "text-primary" },
];

export default function FarmerHomePage() {
  return (
    <div className="hero-gradient mx-auto min-h-full max-w-md">
      <header className="sticky top-0 z-50 flex h-14 w-full items-center border-b border-outline-variant bg-background px-container-margin">
        <div className="flex items-center gap-2.5">
          <Image src="/logo-circle.png" alt="" width={32} height={32} className="size-8" priority />
          <h1 className="font-headline-md-mobile text-headline-md-mobile font-bold text-primary">
            AgriViet AI
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-surface-container active:scale-95">
            <Bell className="size-6 text-on-surface-variant" />
          </button>
          <button className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-surface-container active:scale-95">
            <UserCircle className="size-6 text-on-surface-variant" />
          </button>
        </div>
      </header>

      <section className="space-y-4 px-container-margin pb-10 pt-6">
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile mb-1 text-primary">
            Chào buổi sáng, Bác Ba!
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Hôm nay vườn của bác thế nào rồi?
          </p>
        </div>

        {/* Giá cà phê — thông tin thị trường bà con cần mỗi ngày, đặt ngay
            đầu trang cùng lời chào. Suspense để phần còn lại của trang
            (kể cả WeatherCard phía dưới) không phải chờ query Postgres. */}
        <div className="animate-in fade-in slide-in-from-bottom-2 stagger-1 duration-300">
          <Suspense fallback={<Skeleton className="h-[92px] w-full rounded-xl" />}>
            <CoffeePriceCard />
          </Suspense>
        </div>

        {/* Hai hành động AI chính. */}
        <div className="grid grid-cols-1 gap-3 animate-in fade-in slide-in-from-bottom-2 stagger-2 duration-300">
          <Link
            href="/scan"
            className="group relative flex items-center justify-between overflow-hidden rounded-xl bg-primary p-6 text-white shadow-elevation-2 transition-all duration-150 active:scale-[0.98]"
          >
            <div className="z-10 text-left">
              <span className="font-label-lg text-label-lg mb-1 block text-primary-fixed opacity-90">
                AI CHẨN ĐOÁN
              </span>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile">
                Quét lá ngay
              </h3>
            </div>
            <CaretRight
              weight="bold"
              className="z-10 size-8 transition-transform group-active:translate-x-1"
            />
          </Link>

          <Link
            href="/soil"
            className="group relative flex items-center justify-between overflow-hidden rounded-xl border-2 border-secondary bg-surface-container-lowest p-6 text-secondary transition-all duration-150 active:scale-[0.98]"
          >
            <div className="z-10 text-left">
              <span className="font-label-lg text-label-lg mb-1 block text-secondary opacity-80">
                KIỂM TRA DINH DƯỠNG
              </span>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile">
                Kiểm tra đất
              </h3>
            </div>
            <ChartLineUp weight="bold" className="z-10 size-8" />
          </Link>
        </div>

        {/* Thời tiết — ưu tiên hiển thị nổi bật theo yêu cầu. */}
        <div className="animate-in fade-in slide-in-from-bottom-2 stagger-3 duration-300">
          <WeatherCard />
        </div>

        {/* Góp ảnh — ưu tiên hiển thị nổi bật theo yêu cầu, tách khỏi
            lưới tiện ích phụ bên dưới. */}
        <div className="animate-in fade-in slide-in-from-bottom-2 stagger-4 duration-300">
          <Link
            href="/contribute"
            className="group flex items-center gap-4 rounded-xl border border-primary-fixed-dim bg-surface-container-lowest p-md shadow-elevation-1 transition-all duration-150 active:scale-[0.98]"
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed">
              <Images weight="fill" className="size-6 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-title-md text-title-md text-on-surface">Góp ảnh cho cộng đồng</p>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Gửi ảnh lá bệnh, được cộng điểm thưởng
              </p>
            </div>
            <CaretRight className="size-5 shrink-0 text-outline-variant transition-colors group-hover:text-primary" />
          </Link>
        </div>

        {/* Tiện ích phụ — mua vật tư, đặt cuối trang. */}
        <div className="pt-2">
          <h4 className="font-title-md text-title-md mb-3 text-on-surface-variant">
            Thêm tiện ích
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {secondaryLinks.map(({ href, label, icon: Icon, bg, fg }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 transition-colors duration-150 hover:bg-surface-container-high active:scale-95"
              >
                <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${bg}`}>
                  <Icon weight="fill" className={`size-5 ${fg}`} />
                </div>
                <span className="font-label-lg text-label-lg text-on-surface-variant">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
