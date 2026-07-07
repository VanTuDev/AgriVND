// Icon SVG vẽ riêng cho 3 loại cây (Phosphor không có icon sầu riêng/lúa
// đặc thù). Dùng currentColor nên đổi màu bằng class text-* của Tailwind.

import type { CropType } from "@/lib/mock-data";

type IconProps = { className?: string };

export function RiceIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      {/* thân lúa */}
      <path
        d="M24 44 C24 30 24 20 24 10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* lá */}
      <path
        d="M24 34 C18 32 14 27 13 21 C19 23 23 27 24 33"
        fill="currentColor"
        opacity="0.45"
      />
      <path
        d="M24 30 C30 28 34 23 35 17 C29 19 25 23 24 29"
        fill="currentColor"
        opacity="0.45"
      />
      {/* bông lúa: hạt xếp so le */}
      {[
        [24, 8], [20, 11], [28, 11], [21, 15], [27, 15], [23, 19], [25, 19],
      ].map(([x, y], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="3"
          ry="4.2"
          fill="currentColor"
          transform={`rotate(${x < 24 ? -25 : x > 24 ? 25 : 0} ${x} ${y})`}
        />
      ))}
    </svg>
  );
}

export function CoffeeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      {/* cành */}
      <path
        d="M10 40 C18 34 26 26 38 10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* lá */}
      <path
        d="M30 18 C36 14 42 14 45 16 C42 21 36 23 30 20 Z"
        fill="currentColor"
        opacity="0.45"
      />
      {/* quả cà phê chín thành chùm */}
      <circle cx="16" cy="30" r="5" fill="currentColor" />
      <circle cx="24" cy="33" r="5" fill="currentColor" opacity="0.75" />
      <circle cx="21" cy="24" r="5" fill="currentColor" opacity="0.6" />
      {/* rãnh hạt */}
      <path d="M16 26.5 C15 29 15 31 16 33.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function DurianIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
      {/* cuống */}
      <path
        d="M24 4 C24 7 24 9 24 11"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* thân quả */}
      <ellipse cx="24" cy="27" rx="15" ry="16" fill="currentColor" opacity="0.85" />
      {/* gai */}
      {[
        [24, 8], [14, 13], [34, 13], [9, 22], [39, 22],
        [8, 32], [40, 32], [13, 40], [35, 40], [24, 45],
      ].map(([x, y], i) => {
        const cx = 24, cy = 27;
        const dx = x - cx, dy = y - cy;
        const len = Math.hypot(dx, dy) || 1;
        const tipX = cx + (dx / len) * (len + 4);
        const tipY = cy + (dy / len) * (len + 4);
        return (
          <path
            key={i}
            d={`M${x - 2.5} ${y} L${tipX} ${tipY} L${x + 2.5} ${y}`}
            fill="currentColor"
          />
        );
      })}
      {/* múi sáng */}
      <path
        d="M18 22 C21 19 27 19 30 22 C28 26 20 26 18 22 Z"
        fill="white"
        opacity="0.35"
      />
    </svg>
  );
}

export function CropIcon({
  crop,
  className,
}: {
  crop: CropType;
  className?: string;
}) {
  switch (crop) {
    case "RICE":
      return <RiceIcon className={className} />;
    case "COFFEE":
      return <CoffeeIcon className={className} />;
    case "DURIAN":
      return <DurianIcon className={className} />;
  }
}
