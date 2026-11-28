import type { Metadata } from "next";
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
