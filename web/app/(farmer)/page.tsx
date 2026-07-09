import Link from "next/link";
import { MaterialIcon } from "@/components/ui/material-icon";
import { WeatherCard } from "@/components/farmer/weather-card";

const quickLinks = [
  { href: "/contribute", label: "Góp ảnh", icon: "add_photo_alternate", bg: "bg-tertiary-fixed", fg: "text-tertiary" },
  { href: "/rewards", label: "Đổi quà", icon: "redeem", bg: "bg-secondary-fixed", fg: "text-secondary" },
  { href: "/shop", label: "Mua vật tư", icon: "shopping_cart", bg: "bg-primary-fixed", fg: "text-primary" },
];

export default function FarmerHomePage() {
  return (
    <div className="hero-gradient min-h-full">
      <header className="sticky top-0 z-50 flex h-14 w-full items-center border-b border-outline-variant bg-background px-container-margin">
        <div className="flex items-center gap-3">
          <MaterialIcon name="eco" className="text-primary text-[24px]" />
          <h1 className="font-headline-md-mobile text-headline-md-mobile font-bold text-primary">
            AgriViet AI
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <button className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-surface-container active:scale-95">
            <MaterialIcon name="notifications" className="text-on-surface-variant" />
          </button>
          <button className="flex size-10 items-center justify-center rounded-full transition-colors duration-150 hover:bg-surface-container active:scale-95">
            <MaterialIcon name="account_circle" className="text-on-surface-variant" />
          </button>
        </div>
      </header>

      <section className="px-container-margin pb-6 pt-8">
        <div className="mb-8">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile mb-2 text-primary">
            Chào buổi sáng, Bác Ba!
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Hôm nay vườn của bác thế nào rồi?
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4">
          <Link
            href="/scan"
            className="group relative flex items-center justify-between overflow-hidden rounded-xl bg-primary p-6 text-on-primary shadow-lg transition-all duration-150 active:scale-[0.98]"
          >
            <div className="z-10 text-left">
              <span className="font-label-lg text-label-lg mb-1 block text-primary-fixed opacity-90">
                AI CHẨN ĐOÁN
              </span>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile">
                Quét lá ngay
              </h3>
            </div>
            <MaterialIcon
              name="document_scanner"
              className="absolute -bottom-2 -right-2 text-[64px] opacity-20 transition-transform group-hover:scale-110"
            />
            <MaterialIcon name="arrow_forward_ios" className="z-10 text-[32px]" />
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
            <MaterialIcon
              name="mood"
              className="absolute -bottom-2 -right-2 text-[64px] opacity-10 transition-transform group-hover:scale-110"
            />
            <MaterialIcon name="monitoring" className="z-10 text-[32px]" />
          </Link>
        </div>

        <div className="mb-8 flex items-center gap-4 rounded-xl border border-primary-container bg-primary-container/30 p-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary-container">
            <MaterialIcon name="stars" filled className="text-primary" />
          </div>
          <div>
            <p className="font-body-md text-body-md font-bold text-primary">
              Quét lá miễn phí!
            </p>
            <p className="font-label-lg text-label-lg text-on-primary-fixed-variant">
              Tích điểm đổi quà khi tham gia chẩn đoán.
            </p>
          </div>
        </div>

        <div>
          <h4 className="font-headline-md-mobile text-headline-md-mobile mb-4 text-on-surface">
            Tiện ích nông nghiệp
          </h4>
          <div className="grid grid-cols-3 gap-4">
            {quickLinks.map(({ href, label, icon, bg, fg }) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-3 rounded-xl border border-outline-variant bg-white p-4 transition-colors duration-150 hover:bg-surface-container-high active:scale-95"
              >
                <div className={`flex size-12 items-center justify-center rounded-full ${bg}`}>
                  <MaterialIcon name={icon} className={fg} />
                </div>
                <span className="font-label-lg text-label-lg text-on-surface-variant">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-container-margin pb-10">
        <WeatherCard />
      </section>
    </div>
  );
}
