"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Eye,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  School,
  Settings2,
  ShieldCheck,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";

type InitiativeRow = {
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
  views: number;
  signups: number;
};

const ROLES = ["رائدة/رائد النشاط", "معلمة/معلم", "الموجهة/الموجه الطلابي", "سفير/ة الثقافة", "مساعد إداري", "وكيلة/وكيل", "قائدة/قائد المدرسة", "أخرى"];
const PRINCIPAL_TITLES = ["قائدة المدرسة", "مدير المدرسة"];
const AUDIENCES = ["للطالبات والطلاب", "للطالبات", "للطلاب"];
const STAGES = ["جميع المراحل الدراسية", "المرحلة الابتدائية", "المرحلة المتوسطة", "المرحلة الثانوية"];

type FormState = {
  title: string;
  region: string;
  schoolName: string;
  principalName: string;
  leaderName: string;
  leaderRole: string;
  principalTitle: string;
  audience: string;
  stage: string;
};

const emptyForm: FormState = {
  title: "مبادرة يامال العز",
  region: "",
  schoolName: "",
  principalName: "",
  leaderName: "",
  leaderRole: "رائدة/رائد النشاط",
  principalTitle: "قائدة المدرسة",
  audience: "للطالبات والطلاب",
  stage: "جميع المراحل الدراسية",
};

export default function AdminApp() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [key, setKey] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [rows, setRows] = useState<InitiativeRow[]>([]);
  const [modal, setModal] = useState<null | { mode: "create" } | { mode: "edit"; row: InitiativeRow }>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<InitiativeRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/initiatives", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setRows(data.initiatives ?? []);
      setAuthed(true);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginErr("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر الدخول");
      setAuthed(true);
      await load();
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : "تعذر الدخول");
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    location.reload();
  };

  const origin = useMemo(
    () => (typeof window !== "undefined" ? window.location.origin : ""),
    [],
  );
  const viewUrl = (r: InitiativeRow) => `${origin}/i/${r.slug}`;
  const manageUrl = (r: InitiativeRow) => `${origin}/i/${r.slug}/manage/${r.manageToken}`;

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`تم نسخ ${label} بنجاح`);
    } catch {
      showToast("تعذر النسخ — انسخ الرابط يدوياً");
    }
  };

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: "create" });
  };

  const openEdit = (row: InitiativeRow) => {
    setForm({
      title: row.title,
      region: row.region,
      schoolName: row.schoolName,
      principalName: row.principalName,
      leaderName: row.leaderName,
      leaderRole: row.leaderRole,
      principalTitle: row.principalTitle,
      audience: row.audience,
      stage: row.stage,
    });
    setModal({ mode: "edit", row });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const url =
        modal.mode === "create" ? "/api/admin/initiatives" : `/api/admin/initiatives/${modal.row.id}`;
      const res = await fetch(url, {
        method: modal.mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر الحفظ");
      showToast(modal.mode === "create" ? "تم إنشاء النسخة بنجاح" : "تم حفظ التعديلات");
      setModal(null);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  };

  const duplicate = async (row: InitiativeRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/initiatives/${row.id}/duplicate`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر التكرار");
      showToast("تم إنشاء نسخة مكررة مستقلة برابطين جديدين");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "تعذر التكرار");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      const res = await fetch(`/api/admin/initiatives/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("تعذر الحذف");
      showToast("تم حذف النسخة وجميع بياناتها");
      setDeleting(null);
      await load();
    } catch {
      showToast("تعذر الحذف");
    } finally {
      setBusyId(null);
    }
  };

  /* ================= شاشة الدخول ================= */
  if (loading) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-night">
        <Loader2 className="h-10 w-10 animate-spin text-gold" />
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-night px-6">
        <div className="absolute inset-0">
          <img src="/img/hero.jpg" alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-b from-night/80 via-night/70 to-night" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="glass gold-frame relative z-10 w-full max-w-md rounded-[2rem] p-9"
        >
          <div className="mb-8 text-center">
            <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-gold-soft to-gold-deep shadow-[0_14px_34px_-8px_rgba(217,182,74,.6)]">
              <Swords className="h-8 w-8 text-night" />
            </span>
            <h1 className="font-ruqaa text-3xl font-bold text-sand">
              لوحة <span className="gold-text">المدير</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-mist">
              من هنا تنشئين نسخ المبادرة وتديرينها وتنسخين روابطها
            </p>
          </div>
          <form onSubmit={login} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold text-gold-soft">مفتاح المدير</label>
              <input
                type="password"
                className="input-dark text-center tracking-widest"
                placeholder="••••••••"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                autoFocus
              />
            </div>
            {loginErr && (
              <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {loginErr}
              </p>
            )}
            <button type="submit" disabled={loggingIn} className="btn-gold w-full py-4 disabled:opacity-60">
              {loggingIn ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
              دخول اللوحة
            </button>
            <p className="text-center text-xs leading-relaxed text-mist/70">
              المفتاح الافتراضي للتجربة: admin1234 — يمكن تغييره عبر متغير البيئة ADMIN_KEY
            </p>
          </form>
        </motion.div>
      </main>
    );
  }

  /* ================= لوحة التحكم ================= */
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
              <p className="font-ruqaa text-xl font-bold text-gold-soft">لوحة المدير</p>
              <p className="text-[11px] tracking-wider text-mist">منصة يامال العز للمبادرات الوطنية</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={openCreate} className="btn-gold px-6 py-2.5 text-sm">
              <Plus className="h-4 w-4" /> إنشاء نسخة جديدة
            </button>
            <button onClick={logout} className="btn-ghost px-5 py-2.5 text-sm">
              <LogOut className="h-4 w-4" /> خروج
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-10">
        {/* إحصاءات عامة */}
        <div className="mb-10 grid grid-cols-3 gap-4">
          {[
            { icon: School, label: "نسخة منشأة", value: rows.length },
            { icon: Eye, label: "إجمالي المشاهدات", value: rows.reduce((a, r) => a + r.views, 0) },
            { icon: Users, label: "إجمالي المشاركات", value: rows.reduce((a, r) => a + r.signups, 0) },
          ].map((s) => (
            <div key={s.label} className="glass rounded-2xl px-4 py-6 text-center">
              <s.icon className="mx-auto mb-2 h-5 w-5 text-gold" />
              <p className="text-3xl font-black text-sand">{s.value.toLocaleString("ar-SA-u-nu-latn")}</p>
              <p className="mt-1 text-xs text-mist sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>

        {/* قائمة النسخ */}
        {rows.length === 0 ? (
          <div className="glass rounded-3xl px-8 py-20 text-center">
            <Sparkles className="mx-auto mb-5 h-10 w-10 text-gold" />
            <h2 className="mb-3 font-ruqaa text-3xl font-bold text-sand">لا توجد نسخ بعد</h2>
            <p className="mx-auto mb-8 max-w-md leading-loose text-mist">
              أنشئ أول نسخة من مبادرة «يامال العز» بكتابة اسم المدرسة وقائدتها ومنفذ/ة
              المبادرة، وستحصلين فوراً على رابط مشاهدة ورابط تعديل خاصين بها.
            </p>
            <button onClick={openCreate} className="btn-gold px-8 py-4">
              <Plus className="h-5 w-5" /> إنشاء أول نسخة
            </button>
          </div>
        ) : (
          <div className="grid gap-5">
            <AnimatePresence>
              {rows.map((r) => (
                <motion.article
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="glass rounded-3xl p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold text-sand">{r.schoolName}</h2>
                        <span className="chip !py-1 !text-[11px]">{r.leaderRole}</span>
                        <span className="chip !py-1 !text-[11px]">{r.audience}</span>
                        <span className="chip !py-1 !text-[11px]">{r.stage}</span>
                        {r.region && <span className="chip !py-1 !text-[11px]">تعليم {r.region}</span>}
                      </div>
                      <p className="text-sm leading-relaxed text-mist">
                        {r.title} — منفذ/ة المبادرة: <span className="text-sand">{r.leaderName}</span> —
                        {r.principalTitle}: <span className="text-sand">{r.principalName}</span>
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-mist">
                        <span className="chip !py-1 !text-[11px]">
                          <Eye className="h-3.5 w-3.5" /> {r.views.toLocaleString("ar-SA-u-nu-latn")} مشاهدة
                        </span>
                        <span className="chip !py-1 !text-[11px]">
                          <Users className="h-3.5 w-3.5" /> {r.signups.toLocaleString("ar-SA-u-nu-latn")} مشاركة
                        </span>
                        <span className="chip !py-1 !text-[11px]">
                          {new Date(r.createdAt).toLocaleDateString("ar-SA-u-ca-gregory")}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => copy(viewUrl(r), "رابط المشاهدة")}
                        className="btn-ghost !border-mint/30 px-4 py-2 text-xs !text-mint"
                        title={viewUrl(r)}
                      >
                        <Copy className="h-3.5 w-3.5" /> رابط المشاهدة
                      </button>
                      <button
                        onClick={() => copy(manageUrl(r), "رابط التعديل")}
                        className="btn-ghost px-4 py-2 text-xs"
                        title={manageUrl(r)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> رابط التعديل
                      </button>
                      <a
                        href={`/i/${r.slug}/manage/${r.manageToken}`}
                        className="btn-ghost px-4 py-2 text-xs"
                      >
                        <BarChart3 className="h-3.5 w-3.5" /> لوحة النسخة
                      </a>
                      <a href={`/i/${r.slug}`} target="_blank" className="btn-ghost px-4 py-2 text-xs">
                        <ExternalLink className="h-3.5 w-3.5" /> فتح
                      </a>
                      <button onClick={() => openEdit(r)} className="btn-ghost px-4 py-2 text-xs">
                        <Pencil className="h-3.5 w-3.5" /> تعديل
                      </button>
                      <button
                        onClick={() => duplicate(r)}
                        disabled={busyId === r.id}
                        className="btn-ghost px-4 py-2 text-xs disabled:opacity-50"
                      >
                        {busyId === r.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        تكرار
                      </button>
                      <button
                        onClick={() => setDeleting(r)}
                        className="btn-ghost !border-red-400/30 px-4 py-2 text-xs !text-red-300 hover:!bg-red-400/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> حذف
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ======== نافذة الإنشاء/التعديل ======== */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-night/85 p-4 backdrop-blur-sm"
            onClick={() => setModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 240, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              className="glass gold-frame my-8 w-full max-w-2xl rounded-[2rem] p-8 sm:p-10"
            >
              <div className="mb-8 flex items-start justify-between">
                <div>
                  <h3 className="font-ruqaa text-3xl font-bold text-sand">
                    {modal.mode === "create" ? (
                      <>نسخة جديدة من <span className="gold-text">يامال العز</span></>
                    ) : (
                      "تعديل بيانات النسخة"
                    )}
                  </h3>
                  <p className="mt-2 text-sm text-mist">
                    {modal.mode === "create"
                      ? "ستحصل النسخة فور إنشائها على رابط مشاهدة عام ورابط تعديل خاص — مستقلة تماماً عن بقية النسخ"
                      : "التعديلات تنعكس مباشرة على صفحة المبادرة والتقرير الرسمي"}
                  </p>
                </div>
                <button onClick={() => setModal(null)} className="btn-ghost !rounded-full p-2.5">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-gold-soft">عنوان المبادرة</label>
                  <input
                    className="input-dark"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="مبادرة يامال العز"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-gold-soft">
                    اسم المدرسة <span className="text-gold">*</span>
                  </label>
                  <input
                    className="input-dark"
                    value={form.schoolName}
                    onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                    placeholder="مثال: الابتدائية الخامسة"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-gold-soft">المنطقة التعليمية</label>
                  <input
                    className="input-dark"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    placeholder="مثال: منطقة الرياض"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-gold-soft">
                    اسم قائدة المدرسة <span className="text-gold">*</span>
                  </label>
                  <input
                    className="input-dark"
                    value={form.principalName}
                    onChange={(e) => setForm({ ...form, principalName: e.target.value })}
                    placeholder="الاسم الثلاثي"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold text-gold-soft">
                    اسم منفذ/ة المبادرة <span className="text-gold">*</span>
                  </label>
                  <input
                    className="input-dark"
                    value={form.leaderName}
                    onChange={(e) => setForm({ ...form, leaderName: e.target.value })}
                    placeholder="الاسم الثلاثي"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-gold-soft">صفة المنفذ/ة</label>
                  <div className="flex flex-wrap gap-2">
                    {ROLES.map((role) => (
                      <button
                        type="button"
                        key={role}
                        onClick={() => setForm({ ...form, leaderRole: role })}
                        className={`rounded-full border px-4 py-2 text-sm font-bold transition-all ${
                          form.leaderRole === role
                            ? "border-gold bg-gold/15 text-gold-soft"
                            : "border-gold/15 bg-white/[.03] text-mist hover:border-gold/40"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-gold-soft">مسمى قائد/ة المدرسة</label>
                  <div className="flex flex-wrap gap-2">
                    {PRINCIPAL_TITLES.map((t) => (
                      <button key={t} type="button" onClick={() => setForm({ ...form, principalTitle: t })}
                        className={`rounded-full border px-4 py-2 text-sm font-bold transition ${form.principalTitle === t ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{t}</button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-gold-soft">الجمهور المستهدف</label>
                  <div className="flex flex-wrap gap-2">
                    {AUDIENCES.map((a) => (
                      <button key={a} type="button" onClick={() => setForm({ ...form, audience: a, principalTitle: a === "للطلاب" ? "مدير المدرسة" : a === "للطالبات" ? "قائدة المدرسة" : form.principalTitle })}
                        className={`rounded-full border px-4 py-2 text-sm font-bold transition ${form.audience === a ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{a}</button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-bold text-gold-soft">المرحلة الدراسية</label>
                  <div className="flex flex-wrap gap-2">
                    {STAGES.map((st) => (
                      <button key={st} type="button" onClick={() => setForm({ ...form, stage: st })}
                        className={`rounded-full border px-4 py-2 text-sm font-bold transition ${form.stage === st ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist hover:border-gold/40"}`}>{st}</button>
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={saving} className="btn-gold mt-2 w-full py-4 sm:col-span-2 disabled:opacity-60">
                  {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                  {modal.mode === "create" ? "إنشاء النسخة وتوليد الروابط" : "حفظ التعديلات"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======== تأكيد الحذف ======== */}
      <AnimatePresence>
        {deleting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4 backdrop-blur-sm"
            onClick={() => setDeleting(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full max-w-md rounded-3xl border !border-red-400/25 p-8 text-center"
            >
              <Trash2 className="mx-auto mb-5 h-10 w-10 text-red-300" />
              <h3 className="mb-3 text-2xl font-extrabold text-sand">حذف النسخة نهائياً؟</h3>
              <p className="mb-8 leading-loose text-mist">
                ستحذف نسخة «{deleting.schoolName}» مع جميع مشاهداتها ومشاركاتها وتقاريرها —
                ولا يمكن التراجع.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={remove}
                  disabled={busyId === deleting.id}
                  className="flex-1 rounded-full bg-red-500/90 py-3.5 font-bold text-white transition hover:bg-red-500 disabled:opacity-50"
                >
                  {busyId === deleting.id ? "جارٍ الحذف..." : "نعم، احذف النسخة"}
                </button>
                <button onClick={() => setDeleting(null)} className="btn-ghost flex-1 py-3.5">
                  تراجع
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* تنبيه */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2"
          >
            <div className="glass flex items-center gap-2 rounded-full border !border-gold/40 px-6 py-3.5 text-sm font-bold text-gold-soft shadow-2xl">
              <Check className="h-4 w-4 text-mint" /> {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 border-t border-gold/10 px-6 py-8 text-center text-xs text-mist/70">
        <Settings2 className="mb-2 inline h-4 w-4" /> لوحة المدير — كل النسخ وروابطها وبياناتها تحت
        سيطرتك الكاملة
      </footer>
    </main>
  );
}
