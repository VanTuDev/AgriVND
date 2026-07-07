import type { MetadataRoute } from "next";

// Manifest chuẩn PWA installable (Lighthouse) + đủ điều kiện đóng gói
// TWA lên CH Play. Khi deploy production nhớ giữ nguyên `id` để bản cài
// trên máy người dùng không bị coi là app khác.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "AgriViet AI — Kỹ sư nông nghiệp bỏ túi",
    short_name: "AgriViet",
    description:
      "Chẩn đoán bệnh cây trồng và phân tích đất bằng AI cho nông dân Việt Nam.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7faf4",
    theme_color: "#1b5e3f",
    lang: "vi",
    dir: "ltr",
    categories: ["productivity", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
