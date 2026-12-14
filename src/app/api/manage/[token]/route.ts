import { NextResponse } from "next/server";
import { db } from "@/db";
import { initiatives } from "@/db/schema";
import { getByToken } from "@/lib/queries";
import { eq } from "drizzle-orm";

type Ctx = { params: Promise<{ token: string }> };

/** بوابة رابط التعديل — تجلب بيانات النسخة بعد التحقق من الرمز السري */
export async function GET(_req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const initiative = await getByToken(token);
  if (!initiative) {
    return NextResponse.json({ ok: false, error: "رابط غير صالح" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, initiative });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { token } = await ctx.params;
  const initiative = await getByToken(token);
  if (!initiative) {
    return NextResponse.json({ ok: false, error: "رابط غير صالح" }, { status: 404 });
  }

  const body = (await req.json()) as Partial<{
    title: string;
    region: string;
    schoolName: string;
    principalName: string;
    leaderName: string;
    leaderRole: string;
    audience: string;
    stage: string;
    principalTitle: string;
  }>;

  const [updated] = await db
    .update(initiatives)
    .set({
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.region !== undefined ? { region: body.region } : {}),
      ...(body.schoolName !== undefined ? { schoolName: body.schoolName } : {}),
      ...(body.principalName !== undefined ? { principalName: body.principalName } : {}),
      ...(body.leaderName !== undefined ? { leaderName: body.leaderName } : {}),
      ...(body.leaderRole !== undefined ? { leaderRole: body.leaderRole } : {}),
      ...(body.audience !== undefined ? { audience: body.audience } : {}),
      ...(body.stage !== undefined ? { stage: body.stage } : {}),
      ...(body.principalTitle !== undefined ? { principalTitle: body.principalTitle } : {}),
    })
    .where(eq(initiatives.id, initiative.id))
    .returning();

  return NextResponse.json({ ok: true, initiative: updated });
}
