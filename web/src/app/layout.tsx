import type { Metadata } from "next";
import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-be-vietnam-pro",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["vietnamese", "latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-bricolage-grotesque",
});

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
    <html lang="vi" className={`${beVietnamPro.variable} ${bricolageGrotesque.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
