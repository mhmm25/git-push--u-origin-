"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Film, Play, Square, Volume2, X } from "lucide-react";

const SCENES = [
  { src: "/img/hero.jpg", title: "يامال العز نردّها", sub: "وجنودنا تجسّدها" },
  { src: "/img/flag-team.jpg", title: "على الثغور نقف معاً", sub: "فخر الوطن في ثبات رجاله" },
  { src: "/img/female-soldier.jpg", title: "بنات الوطن", sub: "عزيمة وشموخ في كل ساحة" },
  { src: "/img/soldier-gear.jpg", title: "سهرٌ من أجل الأمان", sub: "نحن ننام وهم يسهرون" },
  { src: "/img/parade.jpg", title: "صفوف العز", sub: "شكراً لحماة الوطن" },
];

/** فيلم/أناشيد «يامال العز» — صوت وفيديو أصليان يعملان من المتصفح دون ملفات خارجية */
export default function InitiativeFilm() {
  const [open, setOpen] = useState(false);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  const stop = () => {
    setOpen(false);
    setPlaying(false);
    setScene(0);
    if (timerRef.current) window.clearInterval(timerRef.current);
    audioRef.current?.close();
    audioRef.current = null;
  };

  const playOriginalAnthem = async () => {
    if (playing) {
      stop();
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    audioRef.current = ctx;
    setPlaying(true);
    setOpen(true);
    setScene(0);

    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);

    const hit = (freq: number, t: number, type: OscillatorType, dur: number, vol = 0.5) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    };

    const now = ctx.currentTime + 0.08;
    // طبل احتفالي: ثلاث ضربات ثم نغمات نشيد قصيرة أصلية
    [0, 0.55, 1.1].forEach((offset, i) => {
      hit(90 + i * 8, now + offset, "triangle", 0.42, 0.9);
      hit(180 + i * 12, now + offset, "square", 0.12, 0.18);
    });
    const melody = [392, 523.25, 587.33, 783.99, 659.25, 587.33, 523.25, 392];
    melody.forEach((f, i) => hit(f, now + 1.65 + i * 0.42, "sawtooth", 0.34, 0.34));

    timerRef.current = window.setInterval(() => {
      setScene((s) => (s + 1) % SCENES.length);
    }, 3200);
  };

  useEffect(() => stop, []);

  const current = SCENES[scene];
  const progress = ((scene + 1) / SCENES.length) * 100;

  return (
    <div>
      <button onClick={playOriginalAnthem} className="btn-gold px-8 py-4">
        {playing ? <Square className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        {playing ? "إيقاف الفيديو/الصوت" : "شغّل فيلم «يامال العز»"}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-night"
          >
            <motion.img
              key={current.src}
              src={current.src}
              alt={current.title}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/35 to-night" />

            <button onClick={stop} className="absolute left-5 top-5 z-10 rounded-full border border-gold/30 bg-night/60 p-3 text-gold-soft" aria-label="إغلاق">
              <X className="h-5 w-5" />
            </button>

            <div className="relative z-10 max-w-4xl px-6 text-center">
              <Film className="mx-auto mb-6 h-9 w-9 text-gold" />
              <h3 className="font-ruqaa text-5xl font-bold text-sand sm:text-7xl">{current.title}</h3>
              <p className="mx-auto mt-6 max-w-2xl font-amiri text-2xl leading-relaxed text-gold-soft">{current.sub}</p>
              <p className="mt-8 flex items-center justify-center gap-2 text-mist"><Volume2 className="h-5 w-5" /> صوت وأناشيد أصلية تعمل من المتصفح</p>
            </div>

            <div className="absolute bottom-10 z-10 w-full max-w-2xl px-6">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gradient-to-l from-gold-soft to-gold transition-all duration-700" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-4 text-center text-sm text-mist">{scene + 1} / {SCENES.length} — فيلم المبادرة</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
