import type { Metadata } from "next";
// @ts-expect-error Next.js processes global CSS imports at build time.
import "./globals.css";

export const metadata: Metadata = {
  title: "عايض البقمي للخدمات اللوجستية",
  description: "حلول الشحن والتوصيل والخدمات اللوجستية داخل المملكة العربية السعودية",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
