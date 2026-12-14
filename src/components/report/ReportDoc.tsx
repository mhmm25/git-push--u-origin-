"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Printer } from "lucide-react";
import { fmtDate, fmtDateTime, fmtHijri } from "@/lib/format";

export type ReportData = {
  initiative: {
    slug: string;
    manageToken: string;
    title: string;
    region: string;
    audience: string;
    stage: string;
    schoolName: string;
    principalName: string;
    leaderName: string;
    leaderRole: string;
    principalTitle: string;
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

const th = "border border-[#0e7a4f]/40 bg-[#0e7a4f] px-3 py-2.5 text-center font-bold text-white";
const td = "border border-[#0e7a4f]/30 px-3 py-2 text-right align-middle";
const tdC = "border border-[#0e7a4f]/30 px-3 py-2 text-center align-middle";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="print-page-break mb-4 mt-9 text-center">
      <h2 className="inline-block border-y-2 border-[#0e7a4f] px-10 py-2 text-xl font-bold text-[#0b5a3b]">
        {children}
      </h2>
    </div>
  );
}

/** التقرير الرسمي — خط أميري، ترويسة وزارة التعليم، جداول منظمة، خيار إظهار/إخفاء الأسماء */
export default function ReportDoc({ data }: { data: ReportData }) {
  const { initiative, stats, participants } = data;
  const [withNames, setWithNames] = useState(false);
  const now = new Date();
  const last7 = stats.days.slice(-7);

  return (
    <main className="min-h-svh bg-night px-4 py-8 sm:px-8">
      {/* ===== شريط التحكم (لا يُطبع) ===== */}
      <div className="no-print mx-auto mb-8 flex max-w-[820px] flex-wrap items-center justify-between gap-4">
        <a
          href={`/i/${initiative.slug}/manage/${initiative.manageToken}`}
          className="btn-ghost px-5 py-2.5 text-sm"
        >
          <ArrowRight className="h-4 w-4" /> عودة للوحة النسخة
        </a>
        <div className="flex flex-wrap items-center gap-3">
          <div className="glass flex overflow-hidden rounded-full text-sm font-bold">
            <button
              onClick={() => setWithNames(false)}
              className={`flex items-center gap-2 px-5 py-2.5 transition ${
                !withNames ? "bg-gold text-night" : "text-mist hover:text-sand"
              }`}
            >
              <EyeOff className="h-4 w-4" /> بدون أسماء
            </button>
            <button
              onClick={() => setWithNames(true)}
              className={`flex items-center gap-2 px-5 py-2.5 transition ${
                withNames ? "bg-gold text-night" : "text-mist hover:text-sand"
              }`}
            >
              <Eye className="h-4 w-4" /> مع الأسماء
            </button>
          </div>
          <button onClick={() => window.print()} className="btn-gold px-7 py-2.5 text-sm">
            <Printer className="h-4 w-4" /> تنزيل PDF
          </button>
        </div>
      </div>

      {/* ===== وثيقة التقرير ===== */}
      <div
        className="print-doc mx-auto w-full max-w-[820px] rounded-xl bg-white p-8 font-amiri text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,.85)] sm:p-12"
        dir="rtl"
        lang="ar"
      >
        {/* الترويسة الرسمية */}
        <header className="mb-2 flex items-start justify-between gap-6 border-b-4 border-double border-[#0e7a4f] pb-5">
          {/* يمين الترويسة: الجهات الرسمية */}
          <div className="text-right text-[15px] font-bold leading-[2] text-ink">
            <p>المملكة العربية السعودية</p>
            <p>وزارة التعليم</p>
            <p>الإدارة العامة للتعليم {initiative.region ? `ب${initiative.region}` : "بالمنطقة"}</p>
            <p>{initiative.schoolName}</p>
          </div>
          {/* المنتصف: شعار المملكة */}
          <div className="flex flex-col items-center gap-1 pt-1">
            <img src="/img/saudi-emblem.svg" alt="شعار المملكة العربية السعودية" className="h-20 w-auto" />
          </div>
          {/* يسار الترويسة: شعار وزارة التعليم */}
          <div className="flex flex-col items-center pt-1 text-center">
            <img src="/img/moe-logo.png" alt="شعار وزارة التعليم" className="h-20 w-auto max-w-[150px] object-contain" />
            <span className="sr-only">وزارة التعليم</span>
          </div>
        </header>

        {/* العنوان الرئيسي — في المنتصف */}
        <div className="mb-2 mt-7 text-center">
          <h1 className="text-3xl font-bold text-ink">
            تقرير إنجاز {initiative.title}
          </h1>
          <p className="mt-2 text-lg text-[#0b5a3b]">
            «تعزيز الانتماء الوطني والاعتزاز بجنود الوطن البواسل»
          </p>
        </div>

        {/* بيانات المبادرة */}
        <table className="mt-6 w-full border-collapse text-[15px]">
          <tbody>
            <tr>
              <td className={`${td} w-1/4 bg-[#0e7a4f]/10 font-bold`}>المدرسة</td>
              <td className={`${td} w-1/4`}>{initiative.schoolName}</td>
              <td className={`${td} w-1/4 bg-[#0e7a4f]/10 font-bold`}>الإدارة التعليمية</td>
              <td className={`${td} w-1/4`}>
                {initiative.region ? `تعليم ${initiative.region}` : "—"}
              </td>
            </tr>
            <tr>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>الجمهور المستهدف</td>
              <td className={td}>{initiative.audience}</td>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>المرحلة الدراسية</td>
              <td className={td}>{initiative.stage}</td>
            </tr>
            <tr>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>منفذ المبادرة</td>
              <td className={td}>
                {initiative.leaderName} ({initiative.leaderRole})
              </td>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>{initiative.principalTitle}</td>
              <td className={td}>{initiative.principalName}</td>
            </tr>
            <tr>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>تاريخ إصدار التقرير</td>
              <td className={td}>{fmtDate(now)}</td>
              <td className={`${td} bg-[#0e7a4f]/10 font-bold`}>الموافق هجرياً</td>
              <td className={td}>{fmtHijri(now)}</td>
            </tr>
          </tbody>
        </table>

        {/* أولاً: مؤشرات التفاعل */}
        <SectionTitle>أولاً: مؤشرات التفاعل والمشاهدة</SectionTitle>
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr>
              <th className={`${th} w-12`}>م</th>
              <th className={th}>المؤشر</th>
              <th className={`${th} w-32`}>القيمة</th>
              <th className={`${th} w-56`}>الدلالة</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["عدد مشاهدات رابط المبادرة", `${stats.views}`, "إجمالي من فتحوا رابط المشاهدة"],
              ["عدد المسجلات في سجل الاعتزاز", `${stats.signups}`, "إثباتات المشارك الموثقة بالمنصة"],
              ["عدد من أدّين التحية للعلم", `${stats.salutes}`, "تفاعل «حيّي العلم» داخل المبادرة"],
              ["متوسط درجات الاختبار الوطني", `${stats.avgQuiz} من 5`, "نتائج لعبة المعلومات الوطنية"],
              ["نسبة التحويل من مشاهدة إلى تسجيل", `${stats.conversion}٪`, "مؤشر فاعلية الوصول والاستجابة"],
            ].map(([label, value, hint], i) => (
              <tr key={label} className={i % 2 ? "bg-[#0e7a4f]/[.04]" : ""}>
                <td className={tdC}>{i + 1}</td>
                <td className={`${td} font-bold`}>{label}</td>
                <td className={`${tdC} font-bold text-[#0b5a3b]`}>{value}</td>
                <td className={`${td} text-[14px] text-ink/75`}>{hint}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ثانياً: التفاعل اليومي */}
        <SectionTitle>ثانياً: التفاعل اليومي خلال آخر سبعة أيام</SectionTitle>
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr>
              <th className={th}>اليوم</th>
              <th className={th}>عدد المشاهدات</th>
              <th className={th}>عدد التسجيلات</th>
            </tr>
          </thead>
          <tbody>
            {last7.map((d, i) => (
              <tr key={d.day} className={i % 2 ? "bg-[#0e7a4f]/[.04]" : ""}>
                <td className={td}>{fmtDate(d.day + "T00:00:00")}</td>
                <td className={tdC}>{d.views}</td>
                <td className={tdC}>{d.signups}</td>
              </tr>
            ))}
            <tr className="bg-[#0e7a4f]/10 font-bold">
              <td className={td}>الإجمالي</td>
              <td className={tdC}>{last7.reduce((a, d) => a + d.views, 0)}</td>
              <td className={tdC}>{last7.reduce((a, d) => a + d.signups, 0)}</td>
            </tr>
          </tbody>
        </table>

        {/* ثالثاً: سجل المشاركين */}
        <SectionTitle>
          ثالثاً: سجل المشاركين {withNames ? "(مع الأسماء)" : "(بدون أسماء)"}
        </SectionTitle>
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr>
              <th className={`${th} w-12`}>م</th>
              <th className={th}>{withNames ? "اسم المشارك" : "المشارك"}</th>
              <th className={th}>الصف</th>
              <th className={`${th} w-24`}>الاختبار</th>
              <th className={`${th} w-28`}>تحية العلم</th>
              <th className={`${th} w-40`}>تاريخ التسجيل</th>
            </tr>
          </thead>
          <tbody>
            {participants.length === 0 ? (
              <tr>
                <td colSpan={6} className={`${tdC} py-6 text-ink/60`}>
                  لا توجد تسجيلات حتى تاريخ إصدار هذا التقرير.
                </td>
              </tr>
            ) : (
              participants.map((p, i) => (
                <tr key={p.id} className={i % 2 ? "bg-[#0e7a4f]/[.04]" : ""}>
                  <td className={tdC}>{i + 1}</td>
                  <td className={`${td} font-bold`}>
                    {withNames ? p.name : `مشاركة رقم (${i + 1})`}
                  </td>
                  <td className={tdC}>{withNames ? p.grade || "—" : "—"}</td>
                  <td className={tdC}>{p.quizScore} / 5</td>
                  <td className={tdC}>{p.saluted ? "أدّتها" : "—"}</td>
                  <td className={`${tdC} text-[13.5px]`}>{fmtDateTime(p.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* رابعاً: الخلاصة */}
        <SectionTitle>رابعاً: خلاصة التقرير</SectionTitle>
        <p className="print-page-break text-justify text-[15.5px] leading-[2.1]">
          بلغ عدد من شاركوا وتفاعلوا مع {initiative.title} عبر رابط المشاهدة ({stats.views}) مشاهدة،
          فيما وثّقت ({stats.signups}) مشاركة الطلاب وتوثيقها في سجل الاعتزاز ب{initiative.schoolName}
          {initiative.region ? ` التابعة لتعليم ${initiative.region}` : ""}، وأدّى (
          {stats.salutes}) منهم ومنهن التحية للعلم عبر التفاعل المخصص، بمتوسط درجات بلغ (
          {stats.avgQuiz} من 5) في الاختبار الوطني المصاحب، وبنسبة تحويل من المشاهدة إلى
          التسجيل قدرها ({stats.conversion}٪). وقد جرى توثيق هذه البيانات آلياً لحظة بلحظة عبر
          منصة «يامال العز» دون الحاجة إلى رفع أي شواهد يدوية، ويُعد هذا التقرير إثباتاً رسمياً
          لتنفيذ المبادرة وحجم الوصول والتفاعل معها.
        </p>

        {/* التوقيعات */}
        <div className="print-page-break mt-12 grid grid-cols-2 gap-8 text-center text-[15px]">
          <div>
            <p className="mb-1 font-bold text-[#0b5a3b]">منفذ المبادرة — {initiative.leaderRole}</p>
            <p className="mb-6">{initiative.leaderName}</p>
            <p className="text-ink/70">التوقيع: ..............................</p>
          </div>
          <div>
            <p className="mb-1 font-bold text-[#0b5a3b]">تعتمد — {initiative.principalTitle}</p>
            <p className="mb-6">{initiative.principalName}</p>
            <p className="text-ink/70">التوقيع والختم: ..............................</p>
          </div>
        </div>

        {/* تذييل الوثيقة */}
        <footer className="mt-12 border-t-2 border-[#0e7a4f] pt-4 text-center text-[13px] leading-loose text-ink/70">
          <p>
            أُصدر هذا التقرير إلكترونياً عبر منصة «يامال العز» للمبادرات الوطنية المدرسية —
            وثّقت بياناته آلياً من سجلات المنصة.
          </p>
          <p>
            {withNames
              ? "هذه النسخة تتضمن أسماء المشاركين/المشاركين — تُستخدم لأغراض التوثيق الرسمي فقط."
              : "هذه النسخة بدون أسماء حفاظاً على خصوصية المشاركين — تتوفر نسخة بالأسماء عند الحاجة الرسمية."}
          </p>
          <p>
            رقم النسخة: {initiative.slug} — {fmtDateTime(now)}
          </p>
        </footer>
      </div>
    </main>
  );
}
