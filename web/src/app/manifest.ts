import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rắn Band — Cổng Nội Bộ",
    short_name: "Rắn Band",
    start_url: "/portal",
    scope: "/",
    display: "standalone",
    background_color: "#fffdf7",
    theme_color: "#ff5722",
    lang: "vi",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
