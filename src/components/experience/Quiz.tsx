"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Check, Medal, RotateCcw, Sparkles, X } from "lucide-react";

type Q = { q: string; options: string[]; answer: number };

const QUESTIONS: Q[] = [
  {
    q: "في أي يومٍ يصادف اليوم الوطني السعودي؟",
    options: ["23 سبتمبر", "12 مارس", "1 يناير", "27 رمضان"],
    answer: 0,
  },
  {
    q: "ما اللونان الرئيسيان في علم المملكة العربية السعودية؟",
    options: ["الأحمر والأبيض", "الأخضر والأبيض", "الأخضر والأسود", "الأزرق والأبيض"],
    answer: 1,
  },
  {
    q: "ماذا يرمز السيف في علم المملكة؟",
    options: ["التجارة والازدهار", "الزراعة والخير", "القوة في تحقيق العدل", "البحر والسفن"],
    answer: 2,
  },
  {
    q: "ما عاصمة المملكة العربية السعودية؟",
    options: ["جدة", "الدمام", "أبها", "الرياض"],
    answer: 3,
  },
  {
    q: "أكملي النشيد: «يامال العز نردّها.. وجنودنا ____»",
    options: ["تجسّدها", "تسمعها", "تقرؤها", "ترويها"],
    answer: 0,
  },
];

/** لعبة «اختبري معلوماتك الوطنية» — تفاعلية بالكامل */
export default function Quiz({ onDone }: { onDone: (score: number) => void }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[step];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const correct = i === current.answer;
    if (correct) setScore((s) => s + 1);
    window.setTimeout(() => {
      if (step + 1 >= QUESTIONS.length) {
        setFinished(true);
        onDone(score + (correct ? 1 : 0));
      } else {
        setStep((s) => s + 1);
        setPicked(null);
      }
    }, 900);
  };

  const restart = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const message =
    score === QUESTIONS.length
      ? "مذهل! معلوماتك الوطنية بمستوى الأبطال — يامال العز فيكِ"
      : score >= 3
        ? "رائع جداً! وطنية تستحق الفخر والاعتزاز"
        : "بداية جميلة.. أعيدي المحاولة وارفعي رصيدك الوطني";

  return (
    <div className="glass gold-frame relative mx-auto w-full max-w-2xl rounded-3xl p-6 sm:p-10">
      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -40, filter: "blur(6px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: 40, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* شريط التقدم */}
            <div className="mb-8 flex items-center gap-3">
              <span className="chip">
                السؤال {step + 1} من {QUESTIONS.length}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-l from-gold-soft to-gold"
                  animate={{ width: `${((step + (picked !== null ? 1 : 0)) / QUESTIONS.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <span className="chip text-mint">
                <Sparkles className="h-3.5 w-3.5" /> {score}
              </span>
            </div>

            <h3 className="mb-8 text-xl leading-relaxed font-extrabold text-sand sm:text-2xl">
              {current.q}
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              {current.options.map((opt, i) => {
                const isPicked = picked === i;
                const isAnswer = current.answer === i;
                const revealed = picked !== null;
                return (
                  <motion.button
                    key={opt}
                    whileHover={revealed ? undefined : { y: -3, scale: 1.015 }}
                    whileTap={revealed ? undefined : { scale: 0.98 }}
                    onClick={() => pick(i)}
                    disabled={revealed}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-5 py-4 text-right text-base font-bold transition-all duration-300 ${
                      revealed && isAnswer
                        ? "border-mint bg-mint/15 text-mint"
                        : revealed && isPicked
                          ? "border-red-400 bg-red-400/10 text-red-300"
                          : "border-gold/20 bg-white/[.04] text-sand hover:border-gold/60 hover:bg-gold/10"
                    }`}
                  >
                    <span>{opt}</span>
                    {revealed && isAnswer && <Check className="h-5 w-5 shrink-0" />}
                    {revealed && isPicked && !isAnswer && <X className="h-5 w-5 shrink-0" />}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="py-6 text-center"
          >
            <motion.div
              initial={{ rotate: -20, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}
              className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold-deep shadow-[0_0_50px_rgba(217,182,74,.45)]"
            >
              {score === QUESTIONS.length ? (
                <Award className="h-12 w-12 text-night" />
              ) : (
                <Medal className="h-12 w-12 text-night" />
              )}
            </motion.div>
            <p className="gold-text mb-2 font-ruqaa text-5xl font-bold">
              {score} / {QUESTIONS.length}
            </p>
            <p className="mx-auto mb-8 max-w-md text-lg leading-relaxed text-mist">{message}</p>
            <button onClick={restart} className="btn-ghost px-7 py-3 text-sm">
              <RotateCcw className="h-4 w-4" /> إعادة التحدي
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
