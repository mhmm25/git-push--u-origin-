import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { db } from "@/db";
import { initiatives } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { eq } from "drizzle-orm";

const makeSlug = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 8);
const makeToken = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  28,
);

type Ctx = { params: Promise<{ id: string }> };

/** تكرار نسخة — تنشئ نسخة مستقلة تماماً برابطين جديدين وعدّادات صفرية */
export async function POST(_req: Request, ctx: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const [src] = await db.select().from(initiatives).where(eq(initiatives.id, id)).limit(1);
  if (!src) {
    return NextResponse.json({ ok: false, error: "النسخة غير موجودة" }, { status: 404 });
  }

  const [copy] = await db
    .insert(initiatives)
    .values({
      slug: makeSlug(),
      manageToken: makeToken(),
      title: src.title,
      region: src.region,
      schoolName: src.schoolName,
      principalName: src.principalName,
      leaderName: src.leaderName,
      leaderRole: src.leaderRole,
      audience: src.audience,
      stage: src.stage,
      principalTitle: src.principalTitle,
    })
    .returning();

  return NextResponse.json({ ok: true, initiative: copy });
}
