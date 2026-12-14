import { NextResponse } from "next/server";
import { db } from "@/db";
import { initiatives } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { eq } from "drizzle-orm";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const { id } = await ctx.params;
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
    .where(eq(initiatives.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ ok: false, error: "النسخة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, initiative: updated });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const deleted = await db.delete(initiatives).where(eq(initiatives.id, id)).returning();
  if (!deleted.length) {
    return NextResponse.json({ ok: false, error: "النسخة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
