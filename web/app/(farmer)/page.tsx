import Link from "next/link";
import {
  Camera,
  Flask,
  Gift,
  HandHeart,
  Leaf,
  ShoppingCart,
} from "@phosphor-icons/react/dist/ssr";

const quickLinks = [
  { href: "/contribute", label: "Góp ảnh", icon: HandHeart },
  { href: "/rewards", label: "Đổi quà", icon: Gift },
  { href: "/shop", label: "Mua vật tư", icon: ShoppingCart },
];

export default function FarmerHomePage() {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-5 pt-10">
      <div className="space-y-1 text-center">
        <p className="flex items-center justify-center gap-2 text-3xl font-bold text-primary">
          <Leaf weight="duotone" className="size-9" /> AgriViet AI
        </p>
        <p className="text-muted-foreground">
          Chụp ảnh — Biết bệnh — Trị đúng
        </p>
      </div>

      <Link
        href="/scan"
        className="flex h-24 items-center justify-center gap-3 rounded-3xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg transition-transform active:scale-[0.98]"
      >
        <Camera weight="fill" className="size-9" /> QUÉT LÁ NGAY
      </Link>

      <Link
        href="/soil"
        className="flex h-16 items-center justify-center gap-3 rounded-2xl border-2 border-accent bg-card text-xl font-semibold text-accent shadow-sm transition-transform active:scale-[0.98]"
      >
        <Flask weight="duotone" className="size-7" /> Kiểm tra đất
      </Link>

      <div className="grid grid-cols-3 gap-3">
        {quickLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center shadow-sm active:bg-secondary"
          >
            <Icon weight="duotone" className="size-8 text-primary" />
            <span className="text-sm font-semibold leading-tight">{label}</span>
          </Link>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Quét miễn phí, không giới hạn. Mỗi lần quét được cộng 10 điểm đổi quà.
      </p>
    </div>
  );
}
