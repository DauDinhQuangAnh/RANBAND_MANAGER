import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Rắn Band — Cổng Nội Bộ",
  appleWebApp: { capable: true, title: "Rắn Band", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  themeColor: "#ff5722",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
