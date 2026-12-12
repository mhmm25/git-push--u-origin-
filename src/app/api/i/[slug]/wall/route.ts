import { NextResponse } from "next/server";
import { db } from "@/db";
import { participants } from "@/db/schema";
import { getBySlug } from "@/lib/queries";
import { desc, eq } from "drizzle-orm";

type Ctx = { params: Promise<{ slug: string }> };

/** جدار الشرف — أحدث المسجلات (للعرض العام داخل صفحة المبادرة) */
export async function GET(_req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const initiative = await getBySlug(slug);
  if (!initiative) {
    return NextResponse.json({ ok: false, error: "المبادرة غير موجودة" }, { status: 404 });
  }

  const rows = await db
    .select({ id: participants.id, name: participants.name, grade: participants.grade })
    .from(participants)
    .where(eq(participants.initiativeId, initiative.id))
    .orderBy(desc(participants.id))
    .limit(40);

  return NextResponse.json({
    ok: true,
    participants: rows.map((r) => ({ id: Number(r.id), name: r.name, grade: r.grade })),
  });
}
