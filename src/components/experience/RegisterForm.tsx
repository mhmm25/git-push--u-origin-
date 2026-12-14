"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Camera, Loader2, PenLine, ShieldCheck } from "lucide-react";
import { fmtHijri } from "@/lib/format";

export type RegisteredInfo = {
  name: string;
  grade: string;
  serial: number;
};

/** نموذج التسجيل في سجل الاعتزاز + شهادة مشاركة رقمية فورية */
export default function RegisterForm({
  slug,
  schoolName,
  quizScore,
  saluted,
  onRegistered,
}: {
  slug: string;
  schoolName: string;
  quizScore: number | null;
  saluted: boolean;
  onRegistered: (info: RegisteredInfo) => void;
}) {
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<RegisteredInfo | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("فضلاً اكتب اسمك الثلاثي بشكل صحيح");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/i/${slug}/participate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, grade, quizScore: quizScore ?? 0, saluted }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر التسجيل");
      const info: RegisteredInfo = {
        name: data.participant.name,
        grade,
        serial: data.participant.serial,
      };
      setDone(info);
      onRegistered(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.form
            key="form"
            onSubmit={submit}
            exit={{ opacity: 0, y: -24 }}
            className="glass gold-frame rounded-[2rem] p-7 sm:p-12"
          >
            <div className="mb-9 text-center">
              <span className="chip mb-5">
                <PenLine className="h-3.5 w-3.5" /> سجل الاعتزاز
              </span>
              <h2 className="mb-3 font-ruqaa text-4xl font-bold sm:text-5xl">
                سجّل اسمك في <span className="gold-text">سجل الشرف</span>
              </h2>
              <p className="mx-auto max-w-lg leading-loose text-mist">
                اكتب اسمك لتوثيق مشاركتك في مبادرة «يامال العز» واحصل على
                شهادة اعتزاز رقمية باسمك ورقمك التسلسلي.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-gold-soft">
                  الاسم الثلاثي <span className="text-gold">*</span>
                </label>
                <input
                  className="input-dark"
                  placeholder="مثال: سارة عبدالله القحطاني"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-gold-soft">
                  الصف / الفصل
                </label>
                <input
                  className="input-dark"
                  placeholder="مثال: الصف الخامس «أ»"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  maxLength={40}
                />
              </div>
            </div>

            {quizScore !== null && (
              <p className="mt-5 flex items-center gap-2 text-sm text-mint">
                <BadgeCheck className="h-4 w-4" />
                ستُرفق نتيجة اختبارك ({quizScore} من 5) في سجل مشاركتك
              </p>
            )}

            {error && (
              <p className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold mt-8 w-full py-4 text-lg disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
              {loading ? "جارٍ التسجيل..." : "توثيق مشاركتي في المبادرة"}
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="cert"
            initial={{ opacity: 0, scale: 0.92, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
          >
            {/* شهادة الاعتزاز */}
            <div className="gold-frame relative overflow-hidden rounded-[2rem] border-2 bg-gradient-to-b from-pine to-night p-8 text-center shadow-[0_40px_90px_-30px_rgba(0,0,0,.8)] sm:p-14">
              <div className="pointer-events-none absolute -top-24 right-1/2 h-64 w-[36rem] translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
              <img
                src="/img/saudi-emblem.svg"
                alt="شعار المملكة"
                className="mx-auto mb-5 h-20 w-auto opacity-90 [filter:brightness(0)_invert(0.9)]"
              />
              <p className="mb-1 text-xs tracking-[.35em] text-mist">منصة يامال العز</p>
              <h3 className="gold-text mb-6 font-ruqaa text-4xl font-bold sm:text-5xl">
                شهادة اعتزاز
              </h3>
              <div className="mb-6 flex items-center gap-4">
                <span className="ornament-line" />
                <span className="text-gold">✦</span>
                <span className="ornament-line" />
              </div>
              <p className="mb-2 text-mist">تشهد منصة «يامال العز» بأن</p>
              <p className="mb-2 font-amiri text-3xl font-bold text-sand sm:text-4xl">
                {done.name}
              </p>
              {done.grade && <p className="mb-2 text-mist">{done.grade}</p>}
              <p className="mx-auto mb-8 max-w-md leading-loose text-mist">
                تثبت هذه الشهادة أن الاسم أعلاه قد شارك في مبادرة «يامال العز» الوطنية —
                {schoolName} — اعتزازاً بجنود وجنديات الوطن البواسل
                {saluted ? "، وأدّى التحية للعلَم" : ""}.
              </p>
              <div className="mb-8 flex flex-wrap items-center justify-center gap-3 text-sm">
                <span className="chip">رقم المشاركة: {String(done.serial).padStart(4, "0")}</span>
                <span className="chip">{fmtHijri(new Date())}</span>
              </div>
              <p className="flex items-center justify-center gap-2 text-xs text-mist/80">
                <Camera className="h-4 w-4" />
                التقط لقطة شاشة أو احتفظ بالشهادة
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
