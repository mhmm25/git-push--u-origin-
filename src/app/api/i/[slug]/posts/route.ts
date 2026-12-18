import { NextResponse } from "next/server";
import { db } from "@/db";
import { wallPosts } from "@/db/schema";
import { getBySlug } from "@/lib/queries";
import { desc, eq } from "drizzle-orm";

type Ctx = { params: Promise<{ slug: string }> };

/** جلب مشاركات لوحة العز — الرسائل والبطاقات والرسومات والتسجيلات */
export async function GET(_req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const initiative = await getBySlug(slug);
  if (!initiative) return NextResponse.json({ ok: false }, { status: 404 });

  const rows = await db
    .select({
      id: wallPosts.id,
      kind: wallPosts.kind,
      region: wallPosts.region,
      name: wallPosts.name,
      role: wallPosts.role,
      message: wallPosts.message,
      media: wallPosts.media,
      createdAt: wallPosts.createdAt,
    })
    .from(wallPosts)
    .where(eq(wallPosts.initiativeId, initiative.id))
    .orderBy(desc(wallPosts.id))
    .limit(80);

  return NextResponse.json({
    ok: true,
    posts: rows.map((r) => ({ ...r, id: Number(r.id), createdAt: r.createdAt.toISOString() })),
  });
}

/** نشر مشاركة جديدة في لوحة العز */
export async function POST(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const initiative = await getBySlug(slug);
  if (!initiative) return NextResponse.json({ ok: false, error: "المبادرة غير موجودة" }, { status: 404 });

  const body = (await req.json()) as Partial<{
    kind: string; name: string; role: string; region: string; message: string; media: string;
  }>;

  const kind = ["message", "card", "draw", "voice"].includes(body.kind || "") ? body.kind! : "message";
  const role = (body.role || "طالب").trim().slice(0, 30);
  const region = (body.region || "الرياض").trim().slice(0, 40);
  const name = (body.name || "مشاركة بدون اسم").trim().slice(0, 80) || "مشاركة بدون اسم";
  const message = (body.message || "").trim().slice(0, 280);
  const media = (body.media || "").trim();

  if (kind === "draw" || kind === "voice") {
    if (!media.startsWith("data:") || media.length > 5_500_000) {
      return NextResponse.json({ ok: false, error: "الملف كبير أو غير صالح — جرّبي ملفاً أصغر" }, { status: 400 });
    }
  } else if (message.length < 4) {
    return NextResponse.json({ ok: false, error: "اكتبي رسالة قصيرة على الأقل" }, { status: 400 });
  }

  const [created] = await db
    .insert(wallPosts)
    .values({ initiativeId: initiative.id, kind, region, name, role, message, media })
    .returning();

  return NextResponse.json({ ok: true, post: { ...created, id: Number(created.id), createdAt: created.createdAt.toISOString() } });
}
