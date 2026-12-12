import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Tajawal, Amiri, Aref_Ruqaa } from "next/font/google";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

const ruqaa = Aref_Ruqaa({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-ruqaa",
});

export const metadata: Metadata = {
  title: "منصة يامال العز — منصة المبادرات الوطنية المدرسية",
  description:
    "منصة رقمية لإنشاء وإدارة نسخ مستقلة من مبادرة «يامال العز» الوطنية، مع روابط مشاهدة وتعديل خاصة، وتحليلات فورية، وتقارير رسمية جاهزة للطباعة.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${tajawal.variable} ${amiri.variable} ${ruqaa.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
