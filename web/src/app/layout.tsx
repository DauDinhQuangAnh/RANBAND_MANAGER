import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rắn Band — Âm nhạc & Khám phá Đồng Nai",
  description:
    "Trang chính thức của Rắn Band tại Đồng Nai: Live Session mộc mạc, khám phá địa điểm vui chơi và hành trình lan tỏa năng lượng tích cực.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Bricolage+Grotesque:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
