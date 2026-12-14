"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Flag,
  Loader2,
  Lock,
  Percent,
  Printer,
  Save,
  ShieldCheck,
  Sparkles,
  Swords,
  TrendingUp,
  Users,
} from "lucide-react";
import { fmtDateTime } from "@/lib/format";

export type ManageData = {
  initiative: {
    id: string;
    slug: string;
    manageToken: string;
    title: string;
    region: string;
    schoolName: string;
    principalName: string;
    leaderName: string;
    leaderRole: string;
    principalTitle: string;
    audience: string;
    stage: string;
    createdAt: string;
  };
  stats: {
    views: number;
    signups: number;
    salutes: number;
    avgQuiz: number;
    conversion: number;
    days: { day: string; views: number; signups: number }[];
  };
  participants: {
    id: number;
    name: string;
    grade: string;
    quizScore: number;
    saluted: boolean;
    createdAt: string;
  }[];
};

const ROLES = ["رائدة/رائد النشاط", "معلمة/معلم", "الموجهة/الموجه الطلابي", "سفير/ة الثقافة", "مساعد إداري", "وكيلة/وكيل", "قائدة/قائد المدرسة", "أخرى"];
const PRINCIPAL_TITLES = ["قائدة المدرسة", "مدير المدرسة"];
const AUDIENCES = ["للطالبات والطلاب", "للطالبات", "للطلاب"];
const STAGES = ["جميع المراحل الدراسية", "المرحلة الابتدائية", "المرحلة المتوسطة", "المرحلة الثانوية"];

function BarChart({ days }: { days: ManageData["stats"]["days"] }) {
  const W = 720;
  const H = 220;
  const pad = { t: 16, b: 34, l: 8, r: 8 };
  const max = Math.max(4, ...days.map((d) => Math.max(d.views, d.signups)));
  const bw = (W - pad.l - pad.r) / days.length;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px]">
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line
            key={g}
            x1={pad.l}
            x2={W - pad.r}
            y1={pad.t + (H - pad.t - pad.b) * (1 - g)}
            y2={pad.t + (H - pad.t - pad.b) * (1 - g)}
            stroke="rgba(240,223,168,.08)"
            strokeDasharray="3 5"
          />
        ))}
        {days.map((d, i) => {
          const x = pad.l + i * bw;
          const vh = ((H - pad.t - pad.b) * d.views) / max;
          const sh = ((H - pad.t - pad.b) * d.signups) / max;
          const label = new Date(d.day + "T00:00:00").toLocaleDateString("ar-SA-u-ca-gregory", {
            day: "numeric",
            month: "numeric",
          });
          return (
            <g key={d.day}>
              <rect
                x={x + bw * 0.16}
                y={H - pad.b - vh}
                width={bw * 0.3}
                height={Math.max(2, vh)}
                rx={3}
                fill="rgba(110,231,183,.35)"
              >
                <title>{`${label} — مشاهدات: ${d.views}`}</title>
              </rect>
              <rect
                x={x + bw * 0.52}
                y={H - pad.b - sh}
                width={bw * 0.3}
                height={Math.max(2, sh)}
                rx={3}
                fill="url(#goldBar)"
              >
                <title>{`${label} — تسجيلات: ${d.signups}`}</title>
              </rect>
              <text
                x={x + bw / 2}
                y={H - 12}
                textAnchor="middle"
                fontSize="10"
                fill="rgba(159,200,182,.8)"
              >
                {label}
              </text>
            </g>
          );
        })}
        <defs>
          <linearGradient id="goldBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0dfa8" />
            <stop offset="100%" stopColor="#a97e1f" />
          </linearGradient>
        </defs>
      </svg>
      <div className="mt-3 flex items-center justify-center gap-6 text-xs text-mist">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-mint/50" /> المشاهدات
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-gold" /> التسجيلات
        </span>
      </div>
    </div>
  );
}

export default function ManageApp({ data }: { data: ManageData }) {
  const { initiative, stats, participants } = data;
  const [form, setForm] = useState({
    title: initiative.title,
    region: initiative.region,
    schoolName: initiative.schoolName,
    principalName: initiative.principalName,
    leaderName: initiative.leaderName,
    leaderRole: initiative.leaderRole,
    principalTitle: initiative.principalTitle,
    audience: initiative.audience,
    stage: initiative.stage,
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const viewUrl = `${origin}/i/${initiative.slug}`;
  const reportUrl = `/i/${initiative.slug}/report/${initiative.manageToken}`;

  const copyView = async () => {
    try {
      await navigator.clipboard.writeText(viewUrl);
      showToast("تم نسخ رابط العرض العام العام — شاركه مع الطلبة والطالبات والمنسوبين");
    } catch {
      showToast("تعذر النسخ");
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/manage/${initiative.manageToken}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "تعذر الحفظ");
      showToast("تم حفظ التعديلات — ستظهر في الصفحة والتقرير");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const cards = useMemo(
    () => [
      { icon: Eye, label: "مشاهدات الرابط", value: stats.views, hint: "كل فتح لرابط المشاهدة يُحتسب هنا" },
      { icon: Users, label: "المسجلات في سجل الاعتزاز", value: stats.signups, hint: "إثباتات المشاركة الموثقة" },
      { icon: Flag, label: "أدّين التحية للعلم", value: stats.salutes, hint: "تفاعل «حيّي العلم»" },
      { icon: Award, label: "متوسط الاختبار", value: `${stats.avgQuiz} / 5`, hint: "نتائج لعبة المعلومات الوطنية" },
      { icon: Percent, label: "نسبة التحويل", value: `${stats.conversion}٪`, hint: "من مشاهدة إلى تسجيل" },
    ],
    [stats],
  );

  return (
    <main className="relative min-h-svh bg-night">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(14,122,79,.18),transparent)]" />

      {/* شريط علوي */}
      <header className="sticky top-0 z-40 border-b border-gold/10 bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-soft to-gold-deep">
              <Swords className="h-5 w-5 text-night" />
            </span>
            <div>
              <p className="font-ruqaa text-lg font-bold leading-tight text-gold-soft">
                {initiative.title}
              </p>
              <p className="text-[11px] text-mist">{initiative.schoolName} — الرابط الخاص بـ{initiative.leaderRole}: {initiative.leaderName}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={copyView} className="btn-ghost !border-mint/30 px-4 py-2 text-xs !text-mint">
              <Copy className="h-3.5 w-3.5" /> نسخ رابط العرض العام
            </button>
            <a href={`/i/${initiative.slug}`} target="_blank" className="btn-ghost px-4 py-2 text-xs">
              <ExternalLink className="h-3.5 w-3.5" /> فتح صفحة المبادرة
            </a>
            <a href={reportUrl} className="btn-gold px-5 py-2 text-xs">
              <FileText className="h-3.5 w-3.5" /> تنزيل PDF / التقرير
            </a>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl space-y-8 px-6 py-10">
        {/* تنبيه الخصوصية */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-4 rounded-2xl border border-gold/25 bg-gold/[.06] p-5"
        >
          <Lock className="mt-0.5 h-5 w-5 flex-none text-gold" />
          <p className="text-sm leading-loose text-gold-soft">
            هذه صفحتك الخاصة برابط التعديل — <b>لا تشاركها مع أحد</b>. من هنا فقط تتابع
            التحليلات ويمكنك تنزيل التقرير الرسمي. زوار رابط العرض العام لا يستطيعون الوصول لهذه
            الصفحة ولا للتقرير، ولا نطلب منك رفع أي شواهد — كل الإثباتات تُجمع آلياً.
          </p>
        </motion.div>

        {/* بطاقات المؤشرات */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="glass rounded-3xl p-5"
            >
              <c.icon className="mb-3 h-6 w-6 text-gold" />
              <p className="text-3xl font-black text-sand">{c.value}</p>
              <p className="mt-1 text-sm font-bold text-gold-soft">{c.label}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-mist/80">{c.hint}</p>
            </motion.div>
          ))}
        </div>

        {/* الرسم البياني */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-3xl p-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-sand">
              <TrendingUp className="h-5 w-5 text-gold" /> التفاعل اليومي — آخر 14 يوماً
            </h2>
            <span className="chip !py-1 !text-[11px]">
              <BarChart3 className="h-3.5 w-3.5" /> تحديث لحظي
            </span>
          </div>
          <BarChart days={stats.days} />
        </motion.section>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          {/* تعديل البيانات */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="glass rounded-3xl p-7"
          >
            <h2 className="mb-6 flex items-center gap-2 text-xl font-extrabold text-sand">
              <ShieldCheck className="h-5 w-5 text-gold" /> بيانات النسخة
            </h2>
            <form onSubmit={save} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">عنوان المبادرة</label>
                <input
                  className="input-dark !py-3 text-sm"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">اسم المدرسة</label>
                <input
                  className="input-dark !py-3 text-sm"
                  value={form.schoolName}
                  onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">المنطقة التعليمية</label>
                <input
                  className="input-dark !py-3 text-sm"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">{form.principalTitle}</label>
                <input
                  className="input-dark !py-3 text-sm"
                  value={form.principalName}
                  onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">منفذ/ة المبادرة</label>
                <input
                  className="input-dark !py-3 text-sm"
                  value={form.leaderName}
                  onChange={(e) => setForm({ ...form, leaderName: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">صفة المنفذ/ة</label>
                <div className="flex flex-wrap gap-1.5">
                  {ROLES.map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setForm({ ...form, leaderRole: r })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                        form.leaderRole === r
                          ? "border-gold bg-gold/15 text-gold-soft"
                          : "border-gold/15 text-mist hover:border-gold/40"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">مسمى قائد/ة المدرسة</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRINCIPAL_TITLES.map((t) => (
                    <button key={t} type="button" onClick={() => setForm({ ...form, principalTitle: t })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${form.principalTitle === t ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{t}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">الجمهور المستهدف</label>
                <div className="flex flex-wrap gap-1.5">
                  {AUDIENCES.map((a) => (
                    <button key={a} type="button" onClick={() => setForm({ ...form, audience: a, principalTitle: a === "للطلاب" ? "مدير المدرسة" : a === "للطالبات" ? "قائدة المدرسة" : form.principalTitle })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${form.audience === a ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{a}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-gold-soft">المرحلة الدراسية</label>
                <div className="flex flex-wrap gap-1.5">
                  {STAGES.map((st) => (
                    <button key={st} type="button" onClick={() => setForm({ ...form, stage: st })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${form.stage === st ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{st}</button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={saving} className="btn-gold w-full py-3.5 text-sm disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                حفظ التعديلات
              </button>
            </form>
          </motion.section>

          {/* جدول المسجلات */}
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.34 }}
            className="glass overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-gold/10 p-7 pb-5">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-sand">
                <Users className="h-5 w-5 text-gold" /> سجل المشاركات
                <span className="chip !py-0.5 !text-[11px]">{participants.length}</span>
              </h2>
              <a href={reportUrl} className="btn-ghost px-4 py-2 text-xs">
                <Printer className="h-3.5 w-3.5" /> تنزيل PDF
              </a>
            </div>
            <div className="max-h-[430px] overflow-y-auto">
              {participants.length === 0 ? (
                <p className="px-7 py-14 text-center text-sm leading-loose text-mist">
                  <Sparkles className="mx-auto mb-3 h-7 w-7 text-gold" />
                  لا توجد تسجيلات بعد — شارك رابط المشاهدة مع الفئة المستهدفة
                  وستظهر المشاركات هنا لحظياً.
                </p>
              ) : (
                <table className="w-full text-right text-sm">
                  <thead className="sticky top-0 bg-moss/90 backdrop-blur">
                    <tr className="text-xs text-gold-soft">
                      <th className="px-5 py-3 font-bold">#</th>
                      <th className="px-5 py-3 font-bold">الاسم</th>
                      <th className="px-5 py-3 font-bold">الصف</th>
                      <th className="px-5 py-3 font-bold">الاختبار</th>
                      <th className="px-5 py-3 font-bold">التحية</th>
                      <th className="px-5 py-3 font-bold">الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.map((p, i) => (
                      <tr key={p.id} className="border-t border-white/5 text-mist">
                        <td className="px-5 py-3 text-mist/60">{i + 1}</td>
                        <td className="px-5 py-3 font-bold text-sand">{p.name}</td>
                        <td className="px-5 py-3">{p.grade || "—"}</td>
                        <td className="px-5 py-3">{p.quizScore}/5</td>
                        <td className="px-5 py-3">
                          {p.saluted ? (
                            <span className="text-mint">أدّتها</span>
                          ) : (
                            <span className="text-mist/50">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-xs">{fmtDateTime(p.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </motion.section>
        </div>
      </div>

      {/* تنبيه */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2"
        >
          <div className="glass flex items-center gap-2 rounded-full border !border-gold/40 px-6 py-3.5 text-sm font-bold text-gold-soft shadow-2xl">
            <Check className="h-4 w-4 text-mint" /> {toast}
          </div>
        </motion.div>
      )}
    </main>
  );
}
