"use client";

import { useEffect, useRef } from "react";

/** غبار ذهبي وزمرّدي عائم — طبقة إبهار فوق الصفحة كلها */
export default function Particles({ density = 46 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = canvas.offsetWidth);
    let h = (canvas.height = canvas.offsetHeight);
    const onResize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const parts = Array.from({ length: density }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.1 + 0.5,
      s: Math.random() * 0.32 + 0.07,
      o: Math.random() * 0.45 + 0.12,
      drift: (Math.random() - 0.5) * 0.28,
      gold: Math.random() > 0.35,
    }));

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.s;
        p.x += p.drift;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(217,182,74,${p.o})`
          : `rgba(110,231,183,${p.o * 0.65})`;
        ctx.shadowBlur = 9;
        ctx.shadowColor = p.gold ? "rgba(217,182,74,.85)" : "rgba(110,231,183,.6)";
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [density]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[6] h-full w-full opacity-70"
    />
  );
}
