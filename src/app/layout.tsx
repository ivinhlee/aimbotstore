import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  fallback: ["Playfair Display", "Georgia", "serif"],
  display: "swap",
});

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  fallback: ["Inter", "Arial", "sans-serif"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  fallback: ["ui-monospace", "monospace"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "aimbot — Gaming gear tinh tuyển",
    template: "%s | aimbot",
  },
  description:
    "Khám phá gaming gear hiệu năng cao được tuyển chọn kỹ lưỡng — chuột, bàn phím và phụ kiện cho những phiên chơi chính xác.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "aimbot",
    title: "aimbot — Gaming gear tinh tuyển",
    description:
      "Thiết bị gaming hiệu năng cao, tuyển chọn cho trải nghiệm chính xác và khác biệt.",
  },
  twitter: {
    card: "summary_large_image",
    title: "aimbot — Gaming gear tinh tuyển",
    description:
      "Thiết bị gaming hiệu năng cao, tuyển chọn cho trải nghiệm chính xác và khác biệt.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
