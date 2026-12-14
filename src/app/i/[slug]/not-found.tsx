import Link from "next/link";
import { Flag, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-night px-6 text-center">
      <Flag className="mb-6 h-14 w-14 text-gold" />
      <h1 className="mb-3 font-ruqaa text-5xl font-bold text-sand">
        هذه الصفحة <span className="gold-text">غير موجودة</span>
      </h1>
      <p className="mb-10 max-w-md leading-loose text-mist">
        ربما الرابط غير صحيح أو أن نسخة المبادرة قد حُذفت. تأكد من الرابط أو
        تواصلي مع منفذ/ة المبادرة.
      </p>
      <Link href="/" className="btn-gold px-8 py-4">
        <Home className="h-5 w-5" /> العودة للمنصة
      </Link>
    </main>
  );
}
