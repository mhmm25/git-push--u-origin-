"use client";

import { useEffect, useState } from "react";
import { Medal } from "lucide-react";

type WallEntry = { id: number; name: string; grade: string };

/** جدار الشرف — شريط متحرك بأسماء المسجلات */
export default function HonorWall({
  slug,
  extra,
}: {
  slug: string;
  extra: WallEntry | null;
}) {
  const [entries, setEntries] = useState<WallEntry[]>([]);

  useEffect(() => {
    fetch(`/api/i/${slug}/wall`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setEntries(d.participants as WallEntry[]);
      })
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (extra) {
      setEntries((prev) => (prev.some((p) => p.id === extra.id) ? prev : [extra, ...prev]));
    }
  }, [extra]);

  if (!entries.length) return null;

  const row = extra ? [extra, ...entries.filter((e) => e.id !== extra.id)] : entries;
  const doubled = [...row, ...row];

  return (
    <div className="relative overflow-hidden py-4" dir="ltr">
      <div className="animate-marquee flex w-max gap-3" style={{ direction: "ltr" }}>
        {doubled.map((e, i) => (
          <span
            key={`${e.id}-${i}`}
            className="chip flex-none !px-5 !py-2.5 !text-sm"
            dir="rtl"
          >
            <Medal className="h-4 w-4 text-gold" />
            <span className="font-bold text-sand">{e.name}</span>
            {e.grade && <span className="text-mist/70">— {e.grade}</span>}
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-night to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-night to-transparent" />
    </div>
  );
}
