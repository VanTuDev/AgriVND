import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgriViet AI — Kỹ sư nông nghiệp bỏ túi",
    short_name: "AgriViet",
    description:
      "Chẩn đoán bệnh cây trồng và phân tích đất bằng AI cho nông dân Việt Nam.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7faf4",
    theme_color: "#1b5e3f",
    lang: "vi",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
