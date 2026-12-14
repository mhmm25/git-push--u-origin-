"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flag, HandMetal } from "lucide-react";
import CountUp from "@/components/CountUp";

type Burst = { id: number; angle: number; dist: number; size: number; delay: number };

/** قسم «حيِّ العلم» — زر تحية تفاعلي مع انفجار جزيئات ذهبية */
export default function Salute({
  salutes,
  saluted,
  onSalute,
}: {
  salutes: number;
  saluted: boolean;
  onSalute: () => void;
}) {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const idRef = useRef(0);

  const fire = () => {
    onSalute();
    const batch: Burst[] = Array.from({ length: 22 }, () => ({
      id: idRef.current++,
      angle: Math.random() * Math.PI * 2,
      dist: 90 + Math.random() * 170,
      size: 4 + Math.random() * 7,
      delay: Math.random() * 0.12,
    }));
    setBursts(batch);
    window.setTimeout(() => setBursts([]), 1300);
  };

  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      {/* النص والزر */}
      <div className="text-center lg:text-right">
        <span className="chip mb-6">
          <Flag className="h-3.5 w-3.5" /> لحظة اعتزاز تفاعلية
        </span>
        <h2 className="mb-5 font-ruqaa text-4xl font-bold leading-snug sm:text-5xl">
          حيِّ <span className="gold-text">العلَم</span>
          <br />
          وأدِّ التحية لوطنك
        </h2>
        <p className="mb-9 max-w-md text-lg leading-loose text-mist max-lg:mx-auto">
          بضغطة واحدة ترفع التحية لعلم المملكة ولجنودنا البواسل المرابطين على
          الثغور، وتُسجَّل لحظتك ضمن إثباتات تفاعل المبادرة.
        </p>

        <div className="relative inline-block">
          {/* جزيئات الانفجار */}
          <div className="pointer-events-none absolute inset-0 z-10">
            {bursts.map((b) => (
              <motion.span
                key={b.id}
                initial={{ x: "-50%", y: "-50%", opacity: 1, scale: 1 }}
                animate={{
                  x: `calc(-50% + ${Math.cos(b.angle) * b.dist}px)`,
                  y: `calc(-50% + ${Math.sin(b.angle) * b.dist}px)`,
                  opacity: 0,
                  scale: 0.2,
                }}
                transition={{ duration: 1.1, delay: b.delay, ease: "easeOut" }}
                className="absolute left-1/2 top-1/2 rounded-full"
                style={{
                  width: b.size,
                  height: b.size,
                  background: b.id % 3 === 0 ? "#34d399" : "#f0dfa8",
                  boxShadow: "0 0 12px rgba(217,182,74,.9)",
                }}
              />
            ))}
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={fire}
            className={`btn-gold animate-pulse-ring relative px-12 py-6 text-xl ${
              saluted ? "opacity-95" : ""
            }`}
          >
            <HandMetal className="h-6 w-6" />
            {saluted ? "تحية أخرى للعلَم" : "أدُّوا التحية الآن"}
          </motion.button>
        </div>

        <AnimatePresence>
          {saluted && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-6 text-mint"
            >
              أدَّيتَ التحية — سيُدوَّن ذلك في سجل مشاركتك عند التسجيل
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* العلم والعدّاد */}
      <div className="relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="glass gold-frame overflow-hidden rounded-3xl p-4 sm:p-6"
        >
          <div className="relative overflow-hidden rounded-2xl">
            <img
              src="/img/saudi-flag.jpg"
              alt="علم المملكة العربية السعودية"
              className="animate-kenburns aspect-[16/10] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
            <p className="absolute bottom-4 right-4 font-amiri text-xl font-bold text-sand">علم المملكة العربية السعودية</p>
          </div>
          <div className="mt-6 flex items-center justify-center gap-4 border-t border-gold/20 pt-6">
            <div className="text-center">
              <p className="gold-text font-ruqaa text-5xl font-bold">
                <CountUp to={salutes} />
              </p>
              <p className="mt-2 text-sm text-mist">تحية مرفوعة للعلَم</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
