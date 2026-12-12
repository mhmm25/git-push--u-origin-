import { NextResponse } from "next/server";
import { db } from "@/db";
import { participants } from "@/db/schema";
import { getBySlug } from "@/lib/queries";
import { eq, sql } from "drizzle-orm";

type Ctx = { params: Promise<{ slug: string }> };

/** تسجيل مشاركة في سجل الاعتزاز */
export async function POST(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const initiative = await getBySlug(slug);
  if (!initiative) {
    return NextResponse.json({ ok: false, error: "المبادرة غير موجودة" }, { status: 404 });
  }

  const body = (await req.json()) as {
    name?: string;
    grade?: string;
    quizScore?: number;
    saluted?: boolean;
  };

  const name = (body.name ?? "").trim();
  const grade = (body.grade ?? "").trim().slice(0, 40);
  const quizScore = Math.max(0, Math.min(5, Math.round(Number(body.quizScore ?? 0))));
  const saluted = Boolean(body.saluted);

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json(
      { ok: false, error: "فضلاً أدخلي الاسم بشكل صحيح (حرفان على الأقل)" },
      { status: 400 },
    );
  }

  const [created] = await db
    .insert(participants)
    .values({ initiativeId: initiative.id, name, grade, quizScore, saluted })
    .returning();

  const [c] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(participants)
    .where(eq(participants.initiativeId, initiative.id));

  return NextResponse.json({
    ok: true,
    participant: { id: Number(created.id), name: created.name, serial: Number(c?.n ?? created.id) },
    total: Number(c?.n ?? 0),
  });
}
