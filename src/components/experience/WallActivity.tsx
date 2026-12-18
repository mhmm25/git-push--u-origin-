"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Download,
  Eraser,
  Eye,
  MapPin,
  Mic,
  PenLine,
  Sparkles,
  X,
} from "lucide-react";

type Post = {
  id: number;
  kind: string;
  region: string;
  name: string;
  role: string;
  message: string;
  media: string;
  createdAt: string;
};

const REGIONS = [
  ["الرياض", 66, 62], ["مكة المكرمة", 45, 72], ["المدينة المنورة", 42, 42], ["القصيم", 55, 51],
  ["المنطقة الشرقية", 79, 58], ["عسير", 45, 84], ["تبوك", 24, 27], ["حائل", 43, 39],
  ["جازان", 39, 92], ["نجران", 58, 80], ["الحدود الشمالية", 49, 18], ["الجوف", 28, 22], ["الباحة", 44, 81],
] as const;

const ROLES = ["طالب", "طالبة", "معلم/ة", "مدير/ة المدرسة", "ولي أمر", "منسوب/ة المدرسة"];
const PROMPTS = [
  "شكراً لكم على حماية الوطن",
  "أنتم فخرنا على الثغور",
  "بالحب والولاء لجنودنا البواسل",
  "يامال العز نردّها وجنودنا تجسّدها",
];

function downloadAchievement(posts: Post[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#08281f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const img = new Image();
  img.onload = () => {
    ctx.globalAlpha = 0.95;
    ctx.drawImage(img, 230, 210, 740, 420);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#f0dfa8";
    ctx.font = "bold 64px Amiri, serif";
    ctx.textAlign = "center";
    ctx.fillText("لوحة العز", 600, 105);
    ctx.fillStyle = "#9fc8b6";
    ctx.font = "32px Tajawal, sans-serif";
    ctx.fillText(`${posts.length} مشاركة من خريطة الوطن`, 600, 160);
    ctx.fillStyle = "#d9b64a";
    ctx.font = "30px Amiri, serif";
    ctx.fillText("يامال العز نردّها.. وجنودنا تجسّدها", 600, 745);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "لوحة-العز.png";
    a.click();
  };
  img.src = "/img/saudi-map.svg";
}

function fullscreenMap() {
  // يعمل على أي قسم خريطة في الصفحة
  const el = document.getElementById("shieldSec");
  if (!el) return;
  if (document.fullscreenElement) document.exitFullscreen();
  else el.requestFullscreen?.();
}

export default function WallActivity({ slug, initialStats }: { slug: string; initialStats: { views: number; signups: number } }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [kind, setKind] = useState<"message" | "card" | "draw" | "voice">("message");
  const [name, setName] = useState("");
  const [role, setRole] = useState("طالب");
  const [region, setRegion] = useState("الرياض");
  const [message, setMessage] = useState("");
  const [media, setMedia] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState("all");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);

  const load = useCallback(() => {
    fetch(`/api/i/${slug}/posts`).then((r) => r.json()).then((d) => d.ok && setPosts(d.posts)).catch(() => {});
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of posts) map.set(p.region, (map.get(p.region) || 0) + 1);
    return map;
  }, [posts]);

  const progress = Math.min(100, Math.round(((posts.length + initialStats.signups) / 100) * 100));
  const filtered = filter === "all" ? posts : posts.filter((p) => p.kind === filter);

  const toastMsg = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(""), 2600); };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current!;
    const rect = cv.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (cv.width / rect.width), y: (e.clientY - rect.top) * (cv.height / rect.height) };
  };
  const drawTo = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv || !drawing.current) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const p = point(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0D3D41";
    ctx.lineWidth = 16;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const p = point(e);
    drawing.current = true;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const endDraw = () => {
    drawing.current = false;
    const cv = canvasRef.current;
    if (cv) setMedia(cv.toDataURL("image/png"));
  };
  const clearCanvas = () => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cv.width, cv.height);
    setMedia("");
  };

  const toggleVoice = async () => {
    if (recording) {
      recorder.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks.current = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onload = () => setMedia(String(reader.result));
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      toastMsg("تعذر الوصول إلى الميكروفون");
    }
  };

  const submit = async () => {
    setSaving(true);
    try {
      const payload = { kind, name, role, region, message, media };
      const res = await fetch(`/api/i/${slug}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "تعذر النشر");
      setPosts((prev) => [d.post, ...prev]);
      setMessage("");
      setMedia("");
      setOpen(false);
      toastMsg("نُشرت مشاركتك في لوحة العز");
    } catch (err) {
      toastMsg(err instanceof Error ? err.message : "تعذر النشر");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="shieldSec" className="relative mx-auto max-w-6xl px-6 py-28 scroll-mt-10">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        {/* لوحة العز */}
        <div className="glass gold-frame rounded-[2rem] p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="chip mb-3"><MapPin className="h-3.5 w-3.5" /> لوحة العز</span>
              <h2 className="font-ruqaa text-4xl font-bold">خريطة <span className="gold-text">الاعتزاز</span></h2>
              <p className="mt-2 text-mist">اكتب كلمة شكر لحماة الوطن — تضيء قطعة في خريطة المملكة.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={fullscreenMap} className="btn-ghost !rounded-2xl p-3" aria-label="ملء الشاشة"><Eye className="h-5 w-5" /></button>
              <button onClick={() => downloadAchievement(posts)} className="btn-ghost !rounded-2xl p-3" aria-label="تنزيل صورة الإنجاز"><Download className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-gold/15 bg-[#0d3d41]/40 p-4">
            <img src="/img/saudi-map.svg" alt="خريطة المملكة العربية السعودية" className="mx-auto max-h-[420px] w-full object-contain opacity-95" />
            {REGIONS.map(([label, x, y]) => {
              const n = counts.get(label) || 0;
              return (
                <span
                  key={label}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/60 bg-gold text-[10px] font-black text-night shadow-[0_0_18px_rgba(217,182,74,.8)]"
                  style={{ left: `${x}%`, top: `${y}%`, width: n ? 34 : 14, height: n ? 34 : 14 }}
                  title={`${label}: ${n} مشاركة`}
                >
                  {n > 0 ? n : ""}
                </span>
              );
            })}
          </div>

          <div className="mt-5">
            <p className="mb-2 flex items-center justify-between text-sm text-mist"><span>{posts.length + initialStats.signups} من 100 مشاركة مستهدفة</span><span>{progress}%</span></p>
            <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-l from-gold-soft to-gold transition-all duration-700" style={{ width: `${progress}%` }} /></div>
          </div>
          <button onClick={() => setOpen(true)} className="btn-gold mt-6 w-full py-4"><PenLine className="h-5 w-5" /> أترك بصمتي على الخريطة</button>
        </div>

        {/* معرض الوفاء */}
        <div className="glass rounded-[2rem] p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-ruqaa text-3xl font-bold">معرض <span className="gold-text">الوفاء</span></h3>
            <div className="flex gap-2 text-xs">
              {[["all","الكل"],["message","رسائل"],["draw","رسومات"],["voice","صوت"]].map(([k,l]) => (
                <button key={k} onClick={() => setFilter(k)} className={`rounded-full border px-3 py-1.5 font-bold ${filter === k ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="grid max-h-[560px] gap-4 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-gold/25 p-8 text-center text-mist"><Sparkles className="mx-auto mb-3 h-7 w-7 text-gold" />كن أول من يضيء خريطة الاعتزاز.</div>
            ) : filtered.map((post) => (
              <article key={post.id} className="rounded-2xl border border-gold/12 bg-white/[.04] p-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs text-mist"><span><b className="text-gold-soft">{post.name}</b> — {post.role} — {post.region}</span><span>{new Date(post.createdAt).toLocaleDateString("ar-SA")}</span></div>
                {post.kind === "draw" && post.media ? <img src={post.media} alt="رسمة مشاركة" className="max-h-48 w-full rounded-xl object-contain bg-white p-2" /> : null}
                {post.kind === "voice" && post.media ? <audio src={post.media} controls className="w-full" /> : null}
                {post.message && <p className="mt-2 leading-loose text-sand">“{post.message}”</p>}
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* نافذة المشاركة */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-end justify-center bg-night/85 p-4 backdrop-blur-sm sm:items-center" onClick={() => setOpen(false)}>
            <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} onClick={(e) => e.stopPropagation()} className="glass gold-frame max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] p-6 sm:p-8">
              <div className="mb-6 flex items-start justify-between">
                <div><h3 className="font-ruqaa text-3xl font-bold">أترك بصمتي</h3><p className="mt-2 text-sm text-mist">اختر نوع مشاركتك واكتب رسالتك — ستظهر في معرض الوفاء.</p></div>
                <button onClick={() => setOpen(false)} className="btn-ghost !rounded-full p-2"><X className="h-4 w-4" /></button>
              </div>
              <div className="mb-5 flex flex-wrap gap-2">{([["message","رسالة"],["card","بطاقة"],["draw","رسمة"],["voice","صوت"]] as const).map(([k,l]) => (<button key={k} onClick={() => setKind(k as typeof kind)} className={`rounded-full border px-4 py-2 text-sm font-bold ${kind === k ? "border-gold bg-gold/15 text-gold-soft" : "border-gold/15 text-mist"}`}>{l}</button>))}</div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input className="input-dark" placeholder="اسمك (اختياري)" value={name} onChange={(e) => setName(e.target.value)} />
                <select className="input-dark" value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                <select className="input-dark" value={region} onChange={(e) => setRegion(e.target.value)}>{REGIONS.map(([r]) => <option key={r as string}>{r as string}</option>)}</select>
              </div>
              {kind === "draw" ? (
                <div className="mt-5"><div className="mb-2 flex items-center justify-between"><span className="text-sm font-bold text-gold-soft">ارسم تحيتك للوطن</span><button onClick={clearCanvas} className="btn-ghost px-3 py-1.5 text-xs"><Eraser className="h-3.5 w-3.5" /> مسح</button></div><canvas ref={canvasRef} width={640} height={420} onPointerDown={startDraw} onPointerMove={drawTo} onPointerUp={endDraw} onPointerLeave={endDraw} className="w-full rounded-2xl bg-white touch-none" /><input className="input-dark mt-3" placeholder="تعليق على رسمتك (اختياري)" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
              ) : kind === "voice" ? (
                <div className="mt-5 rounded-2xl border border-gold/15 bg-white/[.03] p-6 text-center"><button onClick={toggleVoice} className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${recording ? "bg-red-500 animate-pulse" : "bg-gold text-night"}`}><Mic className="h-8 w-8" /></button><p className="mt-4 text-mist">{recording ? "يسجل... اضغط للإيقاف" : media ? "تم التسجيل — يمكنك الاستماع أدناه" : "اضغط للتسجيل حتى 30 ثانية"}</p>{media && <audio src={media} controls className="mx-auto mt-4 w-full" />}<input className="input-dark mt-4" placeholder="تعليق (اختياري)" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
              ) : (
                <div className="mt-5"><textarea className="input-dark min-h-32 leading-loose" placeholder="اكتب رسالتك..." value={message} onChange={(e) => setMessage(e.target.value)} maxLength={280} /><div className="mt-3 flex flex-wrap gap-2">{PROMPTS.map((p) => <button key={p} onClick={() => setMessage(p)} className="chip text-xs">{p}</button>)}</div></div>
              )}
              <button onClick={submit} disabled={saving} className="btn-gold mt-6 w-full py-4">{saving ? "جارٍ النشر..." : "نشر مشاركتي"}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {toast && <div className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold/40 bg-night px-6 py-3 text-sm font-bold text-gold-soft shadow-2xl"><Check className="ml-2 inline h-4 w-4 text-mint" />{toast}</div>}
    </section>
  );
}
