"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ChevronDown,
  Eye,
  Flag,
  HeartHandshake,
  Medal,
  MousePointerClick,
  PenLine,
  School,
  Shield,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import Particles from "@/components/Particles";
import CountUp from "@/components/CountUp";
import Quiz from "@/components/experience/Quiz";
import Salute from "@/components/experience/Salute";
import RegisterForm, { type RegisteredInfo } from "@/components/experience/RegisterForm";
import HonorWall from "@/components/experience/HonorWall";
import InitiativeFilm from "@/components/experience/InitiativeFilm";
import WallActivity from "@/components/experience/WallActivity";

export type ExperienceProps = {
  initiative: {
    slug: string;
    title: string;
    region: string;
    audience: string;
    stage: string;
    schoolName: string;
    principalName: string;
    leaderName: string;
    leaderRole: string;
    principalTitle: string;
  };
  stats: { views: number; signups: number; salutes: number };
};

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

export default function Experience({ initiative, stats }: ExperienceProps) {
  const [entered, setEntered] = useState(false);
  const [views, setViews] = useState(stats.views);
  const [signups, setSignups] = useState(stats.signups);
  const [salutes, setSalutes] = useState(stats.salutes);
  const [saluted, setSaluted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [registered, setRegistered] = useState<RegisteredInfo | null>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const saluteKey = `saluted_${initiative.slug}`;

  /* تسجيل المشاهدة مرة واحدة لكل جلسة */
  useEffect(() => {
    const key = `v_${initiative.slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch(`/api/i/${initiative.slug}/visit`, { method: "POST" })
      .then((r) => r.json())
      .then((d) => d.ok && setViews(d.views))
      .catch(() => {});
  }, [initiative.slug]);

  useEffect(() => {
    if (localStorage.getItem(saluteKey)) setSaluted(true);
  }, [saluteKey]);

  const onSalute = useCallback(() => {
    setSalutes((s) => s + 1);
    if (!saluted) {
      setSaluted(true);
      localStorage.setItem(saluteKey, "1");
    }
  }, [saluted, saluteKey]);

  const onRegistered = useCallback((info: RegisteredInfo) => {
    setRegistered(info);
    setSignups((s) => s + 1);
  }, []);

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="relative min-h-screen overflow-x-clip bg-night">
      <Particles />

      {/* ============ بوابة الدخول ============ */}
      <AnimatePresence>
        {!entered && (
          <motion.div
            key="intro"
            exit={{ y: "-100%", transition: { duration: 1, ease: EASE } }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-night"
          >
            <motion.img
              src="/img/hero.jpg"
              alt=""
              initial={{ scale: 1.15, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.5 }}
              transition={{ duration: 2.2, ease: EASE }}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-night/80 via-night/55 to-night" />
            <div className="relative z-10 px-6 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.9, ease: EASE }}
                className="mb-8 flex items-center justify-center gap-3 text-mist"
              >
                <Shield className="h-5 w-5 text-gold" />
                <span className="text-sm tracking-[.3em]">{initiative.schoolName}</span>
              </motion.div>

              <div className="overflow-hidden">
                <motion.h1
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.65, duration: 1.1, ease: EASE }}
                  className="gold-text font-ruqaa text-7xl font-bold leading-[1.15] sm:text-8xl md:text-9xl"
                >
                  يامال العز
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="mx-auto mt-6 max-w-xl font-amiri text-2xl leading-relaxed text-sand/90 sm:text-3xl"
              >
                يامال العز نردّها.. وجنودنا تجسّدها
              </motion.p>

              <motion.button
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.1, duration: 0.8, ease: EASE }}
                onClick={() => setEntered(true)}
                className="btn-gold animate-pulse-ring mt-12 px-12 py-5 text-lg"
              >
                <MousePointerClick className="h-5 w-5" />
                ابدأ التجربة
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============ الواجهة ============ */}
      <section ref={heroRef} className="relative flex min-h-svh items-end overflow-hidden">
        <motion.div style={{ y: heroY }} className="absolute inset-0">
          <img
            src="/img/hero.jpg"
            alt="جندي سعودي يحيي العلم"
            className="animate-kenburns h-[115%] w-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/35 to-night" />
        <div className="absolute inset-0 bg-gradient-to-l from-night/60 via-transparent to-night/40" />

        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-24 pt-40"
        >
          <motion.div
            initial={{ opacity: 0, y: 34 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: EASE }}
            className="mb-7 flex flex-wrap items-center gap-3"
          >
            <span className="chip !border-gold/40 !bg-night/60">
              <School className="h-4 w-4" /> {initiative.schoolName}
            </span>
            {initiative.region && (
              <span className="chip !bg-night/60">تعليم {initiative.region}</span>
            )}
            <span className="chip !bg-night/60">{initiative.audience}</span>
            <span className="chip !bg-night/60">{initiative.stage}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 46 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.15, ease: EASE }}
            className="text-shadow-lg font-ruqaa text-6xl font-bold leading-[1.12] text-sand sm:text-8xl"
          >
            يامال <span className="gold-text">العز</span> نردّها
            <br />
            وجنودنا تجسّدها
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.35, ease: EASE }}
            className="mt-7 max-w-2xl text-lg leading-loose text-sand/85 sm:text-xl"
          >
            مبادرة وطنية مدرسية نرفع فيها أسمى آيات الشكر والعرفان لجنودنا وجنودنا
            البواسل المرابطين على الحدود — شكراً لمن يقف على الجبهات حامياً
            لهذه البلاد.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.55, ease: EASE }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <button onClick={() => scrollTo("register")} className="btn-gold px-9 py-4">
              <PenLine className="h-5 w-5" /> سجّل مشاركتك
            </button>
            <button onClick={() => scrollTo("salute")} className="btn-ghost px-9 py-4">
              <Flag className="h-5 w-5" /> حيّي العلَم
            </button>
          </motion.div>

          {/* العدّادات الحية */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={entered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, delay: 0.75, ease: EASE }}
            className="mt-14 grid max-w-2xl grid-cols-3 gap-3"
          >
            {[
              { icon: Eye, label: "مشاهدة", value: views },
              { icon: Users, label: "مسجّلة", value: signups },
              { icon: Flag, label: "تحية للعلم", value: salutes },
            ].map((s) => (
              <div key={s.label} className="glass rounded-2xl px-4 py-5 text-center">
                <s.icon className="mx-auto mb-2 h-5 w-5 text-gold" />
                <p className="text-2xl font-black text-sand sm:text-3xl">
                  <CountUp to={s.value} />
                </p>
                <p className="mt-1 text-xs text-mist sm:text-sm">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.button
          onClick={() => scrollTo("tribute")}
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-gold-soft/80"
          aria-label="انزلي للأسفل"
        >
          <ChevronDown className="h-8 w-8" />
        </motion.button>
      </section>

      {/* ============ شريط متحرك ============ */}
      <div className="relative border-y border-gold/15 bg-pine/70 py-4" dir="ltr">
        <div className="animate-marquee-fast flex w-max gap-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              dir="rtl"
              className="flex flex-none items-center gap-4 font-amiri text-xl text-gold-soft/90"
            >
              يامال العز نردّها وجنودنا تجسّدها
              <Sparkles className="h-4 w-4 text-gold" />
              شكراً لحماة الوطن
              <Swords className="h-4 w-4 text-gold" />
            </span>
          ))}
        </div>
      </div>

      {/* ============ فيلم ووسائط المبادرة ============ */}
      <section id="media" className="relative mx-auto max-w-6xl px-6 py-24">
        <Reveal className="mb-10 text-center">
          <span className="chip mb-5">
            <Sparkles className="h-3.5 w-3.5" /> وسائط المبادرة
          </span>
          <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">فيلم <span className="gold-text">يامال العز</span></h2>
          <p className="mx-auto mt-4 max-w-2xl leading-loose text-mist">الآن يعمل الفيديو والصوت بداخل المبادرة: فيلم وأناشيد أصلية تعمل من المتصفح مباشرة، وتظهر نفس اللحظات والصور والمعاني.</p>
        </Reveal>
        <Reveal delay={0.08} className="flex justify-center">
          <InitiativeFilm />
        </Reveal>
      </section>

      {/* ============ لوحة العز ومعرض الوفاء ============ */}
      <WallActivity slug={initiative.slug} initialStats={{ views, signups }} />

      {/* ============ فقرات المبادرة ============ */}
      <section id="paragraphs" className="relative mx-auto max-w-6xl px-6 py-28">
        <Reveal className="mb-14 text-center">
          <span className="chip mb-5">فقرات وأقسام المبادرة</span>
          <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">تنسيق <span className="gold-text">الفقرات والصفحات</span></h2>
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { n: "٠١", title: "عن المبادرة", body: "مبادرة يامال العز دعوة تربوية وطنية تعمّق الانتماء والاعتزاز بجنود وجنود الوطن، وتعرّف الطلبة بدورهم في حماية أمن البلاد واستقرارها." },
            { n: "٠٢", title: "الأهداف", body: "تعزيز الهوية الوطنية، وترسيخ قيم الشكر والوفاء لحماة الوطن، ونشر ثقافة الاعتزاز بالعلم والنشيد والانتماء الوطني في الحياة المدرسية." },
            { n: "٠٣", title: "الفئات المستهدفة", body: "الطلاب والمعلمون والمعلمون والإداريون وجميع منسوبو المدرسة في المرحلة الابتدائية والمتوسطة والثانوية، وجميع المراحل بحسب نسخة المدرسة." },
            { n: "٠٤", title: "آلية التنفيذ", body: "تطلق المدرسة رابطها الخاص، ويتفاعل الطلبة مع الفيلم والأناشيد والاختبار والطباعة، ثم يسجلون في سجل الاعتزاز وتُرصد نتائجهم تلقائياً في لوحة المتابعة." },
            { n: "٠٥", title: "المتابعة والقياس", body: "تتابع المنفذ عدد المشاهدات والمشاركين ودرجات الاختبار والتفاعل اليومي من رابطها الخاص، مع خلو التقرير من الأسماء أو إظهارها عند الحاجة الرسمية." },
            { n: "٠٦", title: "الخاتمة", body: "رسالة وفاء من المجتمع المدرسي إلى جنود وجنود الوطن: يامال العز نردّها.. وجنودنا تجسّدها — تقديراً وحباً ووفاءً لمن يقفون على الثغور." },
          ].map((item) => (
            <Reveal key={item.n} delay={Number(item.n.replace("٠","")) * 0.04}>
              <article className="glass group h-full rounded-3xl border-r-4 border-gold/60 p-7 transition-transform duration-500 hover:-translate-y-1">
                <p className="gold-text font-ruqaa text-5xl font-bold">{item.n}</p>
                <h3 className="mt-4 text-2xl font-extrabold text-sand">{item.title}</h3>
                <p className="mt-3 leading-loose text-mist">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ قسم الوفاء ============ */}
      <section id="tribute" className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="/img/soldier-gear.jpg" alt="" className="h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-b from-night via-night/60 to-night" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-6 py-32 text-center sm:py-40">
          <Reveal>
            <HeartHandshake className="mx-auto mb-8 h-12 w-12 text-gold" />
            <p className="font-amiri text-3xl font-bold leading-[2] text-sand sm:text-5xl sm:leading-[1.9]">
              «شكراً لمن يقف على الجبهات
              <br />
              <span className="gold-text">حامياً لهذه البلاد»</span>
            </p>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-loose text-mist">
              هم سور الوطن وحماته.. سهروا لننام، وثبتوا لنطمئن. هذه المبادرة
              رسالة حب ووفاء من طلبتنا إلى كل جنديٍّ بواسل على ثغور الوطن.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ============ التحية ============ */}
      <section id="salute" className="relative mx-auto max-w-6xl scroll-mt-10 px-6 py-28">
        <Reveal>
          <Salute salutes={salutes} saluted={saluted} onSalute={onSalute} />
        </Reveal>
      </section>

      {/* ============ الاختبار ============ */}
      <section id="quiz" className="relative scroll-mt-10 px-6 py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(14,122,79,.22),transparent)]" />
        <div className="relative mx-auto max-w-6xl">
          <Reveal className="mb-14 text-center">
            <span className="chip mb-5">
              <Sparkles className="h-3.5 w-3.5" /> لعبة وطنية
            </span>
            <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">
              اختبر <span className="gold-text">معلوماتك الوطنية</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-loose text-mist">
              خمسة أسئلة سريعة.. أجب عنها واجمع النقاط — نتيجتك تُوثَّق مع
              مشاركتك في سجل الاعتزاز.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Quiz onDone={(s) => setQuizScore(s)} />
          </Reveal>
        </div>
      </section>

      {/* ============ معرض الفخر ============ */}
      <section className="relative mx-auto max-w-6xl px-6 py-28">
        <Reveal className="mb-14 text-center">
          <h2 className="font-ruqaa text-4xl font-bold sm:text-5xl">
            صور من <span className="gold-text">العز والفخر</span>
          </h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { src: "/img/flag-team.jpg", title: "راية خفّاقة", sub: "تحية العلم واجب كل مواطن" },
            { src: "/img/soldier-gear.jpg", title: "أبطالنا على الثغور", sub: "رجال يصونون حدود الوطن" },
            { src: "/img/parade.jpg", title: "عرض العز", sub: "صفوف حماة الوطن البواسل" },
          ].map((g, i) => (
            <motion.figure
              key={g.src}
              initial={{ opacity: 0, y: 60, rotate: i === 1 ? 0 : i === 0 ? -2 : 2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }}
              whileHover={{ y: -10 }}
              className="group relative overflow-hidden rounded-3xl border border-gold/20"
            >
              <img
                src={g.src}
                alt={g.title}
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-ruqaa text-2xl font-bold text-gold-soft">{g.title}</p>
                <p className="mt-1 text-sm text-sand/80">{g.sub}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ============ التسجيل ============ */}
      <section id="register" className="relative scroll-mt-10 px-6 py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_100%,rgba(217,182,74,.12),transparent)]" />
        <div className="relative">
          <RegisterForm
            slug={initiative.slug}
            schoolName={initiative.schoolName}
            quizScore={quizScore}
            saluted={saluted}
            onRegistered={onRegistered}
          />
        </div>
      </section>

      {/* ============ جدار الشرف ============ */}
      <section className="relative py-16">
        <Reveal className="mb-10 text-center">
          <span className="chip mb-4">
            <Medal className="h-3.5 w-3.5" /> جدار الشرف
          </span>
          <h2 className="font-ruqaa text-3xl font-bold sm:text-4xl">
            شرف المشارك في <span className="gold-text">يامال العز</span>
          </h2>
        </Reveal>
        <HonorWall
          slug={initiative.slug}
          extra={registered ? { id: registered.serial, name: registered.name, grade: registered.grade } : null}
        />
      </section>

      {/* ============ التذييل ============ */}
      <footer className="relative border-t border-gold/15 bg-pine/60 px-6 py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center">
          <img
            src="/img/saudi-emblem.svg"
            alt="شعار المملكة العربية السعودية"
            className="h-16 w-auto opacity-80 [filter:brightness(0)_invert(0.92)_sepia(0.25)]"
          />
          <p className="font-amiri text-2xl text-gold-soft">{initiative.title}</p>
          <p className="max-w-xl text-sm leading-relaxed text-mist">
            {initiative.schoolName}
            {initiative.region ? ` — تعليم ${initiative.region}` : ""}
            <br />
            من إعداد {initiative.leaderName} ({initiative.leaderRole}) — بإشراف{" "}
            {initiative.principalTitle} {initiative.principalName}
          </p>
          <div className="flex items-center gap-3 text-xs text-mist/70">
            <span className="ornament-line w-16" />
            <span>منصة يامال العز للمبادرات الوطنية المدرسية</span>
            <span className="ornament-line w-16" />
          </div>
        </div>
      </footer>
    </main>
  );
}
