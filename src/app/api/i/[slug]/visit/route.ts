import { NextResponse } from "next/server";
import { db } from "@/db";
import { visits } from "@/db/schema";
import { getBySlug } from "@/lib/queries";
import { eq, sql } from "drizzle-orm";

type Ctx = { params: Promise<{ slug: string }> };

/** تسجيل مشاهدة لرابط العرض */
export async function POST(_req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const initiative = await getBySlug(slug);
  if (!initiative) {
    return NextResponse.json({ ok: false, error: "المبادرة غير موجودة" }, { status: 404 });
  }

  await db.insert(visits).values({ initiativeId: initiative.id });
  const [v] = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(visits)
    .where(eq(visits.initiativeId, initiative.id));

  return NextResponse.json({ ok: true, views: Number(v?.c ?? 0) });
}
