"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BarChart3,
  Copy,
  Eye,
  FileText,
  Flag,
  KeyRound,
  Link2,
  MousePointerClick,
  PenLine,
  Printer,
  School,
  Shield,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  Wand2,
} from "lucide-react";
import Particles from "@/components/Particles";
import CountUp from "@/components/CountUp";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 44, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Landing({
  totals,
  demoSlug,
}: {
  totals: { initiatives: number; views: number; participants: number };
  demoSlug: string | null;
}) {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-night">
      <Particles />

      {/* ======= الترويسة ======= */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-gold/10 bg-night/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-soft to-gold-deep shadow-[0_8px_24px_-6px_rgba(217,182,74,.6)]">
              <Swords className="h-5 w-5 text-night" />
            </span>
            <span>
              <span className="block font-ruqaa text-xl font-bold leading-none text-gold-soft">
                يامال العز
              </span>
              <span className="mt-1 block text-[11px] tracking-widest text-mist">
                منصة المبادرات الوطنية
              </span>
            </span>
          </Link>
          <Link href="/admin" className="btn-ghost px-6 py-2.5 text-sm">
            <KeyRound className="h-4 w-4" /> دخول المدير
          </Link>
        </div>
      </header>

      {/* ======= البطل ======= */}
      <section className="relative flex min-h-svh items-center overflow-hidden pt-24">
        <div className="absolute inset-0">
          <img
            src="/img/hero.jpg"
            alt=""
            className="animate-kenburns h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/60 to-night" />
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_70%_20%,rgba(14,122,79,.25),transparent)]" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 px-6 pb-24 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <Reveal>
              <span className="chip mb-7">
                <Sparkles className="h-3.5 w-3.5" /> منصة رقمية متكاملة — ليست مجرد مبادرة
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="font-ruqaa text-5xl font-bold leading-[1.2] sm:text-7xl">
                أنشئ نسختك من
                <br />
                <span className="gold-text">«يامال العز»</span> في دقيقة
              </h1>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="mt-7 max-w-xl text-lg leading-loose text-mist">
                منصة تتيح لكل مدرسة إطلاق نسخة مستقلة من مبادرة «يامال العز»
                الوطنية: للطالبات والطلاب وجميع المراحل الدراسية — صفحة تفاعلية مبهرة،
                رابط مشاهدة للفئة المستهدفة، رابط تعديل خاص بالمنفذ/ة، تحليلات فورية
                للمشاهدات والمشاركات، وتقرير رسمي جاهز للطباعة بترويسة وزارة التعليم.
              </p>
            </Reveal>
            <Reveal delay={0.28} className="mt-10 flex flex-wrap gap-4">
              <Link href="/admin" className="btn-gold px-9 py-4">
                <Wand2 className="h-5 w-5" /> أنشئ نسختك الآن
              </Link>
              {demoSlug && (
                <Link href={`/i/${demoSlug}`} className="btn-ghost px-9 py-4">
                  <Eye className="h-5 w-5" /> شاهد تجربة حية
                </Link>
              )}
            </Reveal>

            <Reveal delay={0.4} className="mt-14 grid max-w-lg grid-cols-3 gap-3">
              {[
                { icon: School, label: "نسخة مدرسية", value: totals.initiatives },
                { icon: Eye, label: "مشاهدة", value: totals.views },
                { icon: Users, label: "مشاركة", value: totals.participants },
              ].map((s) => (
                <div key={s.label} className="glass rounded-2xl px-3 py-5 text-center">
                  <s.icon className="mx-auto mb-2 h-5 w-5 text-gold" />
                  <p className="text-2xl font-black sm:text-3xl">
                    <CountUp to={s.value} />
                  </p>
                  <p className="mt-1 text-xs text-mist">{s.label}</p>
                </div>
              ))}
            </Reveal>
          </div>

          {/* بطاقة جانبية */}
          <Reveal delay={0.25} className="max-lg:hidden">
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="glass gold-frame relative rounded-[2rem] p-8"
            >
              <img
                src="/img/flag-team.jpg"
                alt="جنود يحيون العلم"
                className="mb-6 aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <p className="font-amiri text-2xl font-bold leading-relaxed text-sand">
                «يامال العز نردّها.. وجنودنا تجسّدها»
              </p>
              <div className="mt-5 flex items-center gap-3 text-sm text-mist">
                <Shield className="h-4 w-4 text-gold" />
                شكراً لمن يقف على الجبهات حامياً لهذه البلاد
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* ======= كيف تعمل ======= */}
      <section className="relative mx-auto max-w-6xl px-6 py-28">
        <Reveal className="mb-16 text-center">
          <span className="chip mb-5">
            <MousePointerClick className="h-3.5 w-3.5" /> ثلاث خطوات فقط
          </span>
          <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">
            كيف تعمل <span className="gold-text">المنصة؟</span>
          </h2>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: School,
              step: "01",
              title: "أنشئ نسختك",
              desc: "من لوحة المدير: اسم المدرسة، مسمى قائد/ة المدرسة (قائدة أو مدير)، واسم منفذ/ة المبادرة (رائدة النشاط، المعلمة، الموجهة..) — وتصبح النسخة جاهزة فوراً.",
            },
            {
              icon: Link2,
              step: "02",
              title: "شارك رابط المشاهدة",
              desc: "لكل نسخة رابط مشاهدة عام ترسلينه للفئة المستهدفة، ورابط تعديل خاص بالمنفذ/ة لإدارة النسخة ومتابعة الأداء.",
            },
            {
              icon: FileText,
              step: "03",
              title: "حمّلي تقريرك الرسمي",
              desc: "تحليلات فورية للمشاهدات والتسجيلات والتفاعل، وتقرير رسمي منظم بخط أميري وترويسة وزارة التعليم — مع الأسماء أو بدونها.",
            },
          ].map((s, i) => (
            <Reveal key={s.step} delay={i * 0.12}>
              <div className="glass group relative h-full overflow-hidden rounded-3xl p-8 transition-transform duration-500 hover:-translate-y-2">
                <span className="absolute -left-4 -top-6 font-ruqaa text-8xl font-bold text-gold/10 transition-colors duration-500 group-hover:text-gold/20">
                  {s.step}
                </span>
                <s.icon className="mb-6 h-10 w-10 text-gold" />
                <h3 className="mb-3 text-2xl font-extrabold text-sand">{s.title}</h3>
                <p className="leading-loose text-mist">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ======= المزايا ======= */}
      <section className="relative border-y border-gold/10 bg-pine/40 px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-16 text-center">
            <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">
              كل ما تحتاجه <span className="gold-text">منفذ/ة المبادرة</span>
            </h2>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Copy, title: "نسخ مستقلة بالكامل", desc: "كل مدرسة تنشئ نسختها الخاصة بعدّادات وبيانات منفصلة تماماً عن غيرها." },
              { icon: ShieldCheck, title: "رابط تعديل سري", desc: "التقارير والتحليلات والأسماء لا تظهر إلا عبر رابط التعديل الخاص بالمنفذ/ة." },
              { icon: BarChart3, title: "تحليلات وإثباتات فورية", desc: "عدد المشاهدات والمسجلات والتحيات ومتوسط الاختبار — دليل تنفيذ موثّق لحظة بلحظة." },
              { icon: Printer, title: "تقارير رسمية للطباعة", desc: "قوالب وجداول منظمة بخط أميري وترويسة وزارة التعليم، مع خيار إظهار الأسماء أو إخفائها." },
              { icon: Sparkles, title: "تجربة تفاعلية مبهرة", desc: "افتتاحية سينمائية، تحية العلم التفاعلية، لعبة اختبار وطنية، وشهادة اعتزاز فورية باسم كل مشاركة." },
              { icon: Flag, title: "بهوية «يامال العز»", desc: "تصميم فاخر بالأخضر الوطني والذهبي مستوحى من روح المبادرة وصور جنودنا البواسل." },
            ].map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.1}>
                <div className="group h-full rounded-3xl border border-gold/15 bg-night/50 p-7 transition-all duration-500 hover:border-gold/40 hover:bg-night/70">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10 text-gold transition-transform duration-500 group-hover:scale-110">
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-xl font-extrabold text-sand">{f.title}</h3>
                  <p className="text-sm leading-loose text-mist">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ======= دعوة أخيرة ======= */}
      <section className="relative overflow-hidden px-6 py-32">
        <div className="absolute inset-0">
          <img src="/img/parade.jpg" alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-night via-night/70 to-night" />
        </div>
        <Reveal className="relative z-10 mx-auto max-w-3xl text-center">
          <PenLine className="mx-auto mb-6 h-10 w-10 text-gold" />
          <h2 className="mb-5 font-ruqaa text-4xl font-bold leading-snug sm:text-6xl">
            جاهزة لإطلاق <span className="gold-text">مبادرتك؟</span>
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-lg leading-loose text-mist">
            ادخل لوحة المدير، أنشئ نسخة مدرستك، وانسخ روابطها — كل ذلك في
            أقل من دقيقة.
          </p>
          <Link href="/admin" className="btn-gold animate-pulse-ring px-12 py-5 text-lg">
            <KeyRound className="h-5 w-5" /> دخول لوحة المدير
          </Link>
        </Reveal>
      </section>

      {/* ======= تذييل ======= */}
      <footer className="relative border-t border-gold/15 bg-pine/60 px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center">
          <img
            src="/img/saudi-emblem.svg"
            alt="شعار المملكة العربية السعودية"
            className="h-14 w-auto opacity-80 [filter:brightness(0)_invert(0.92)_sepia(0.25)]"
          />
          <p className="font-amiri text-xl text-gold-soft">يامال العز نردّها.. وجنودنا تجسّدها</p>
          <p className="text-xs text-mist/70">
            منصة يامال العز للمبادرات الوطنية المدرسية — صُنعت بحبٍ للوطن وجنوده البواسل
          </p>
        </div>
      </footer>
    </main>
  );
}
