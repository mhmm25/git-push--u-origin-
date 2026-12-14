import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { db } from "@/db";
import { initiatives } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { listInitiativesWithCounts } from "@/lib/queries";

const makeSlug = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 8);
const makeToken = customAlphabet(
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  28,
);

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
  }
  const rows = await listInitiativesWithCounts();
  return NextResponse.json({ ok: true, initiatives: rows });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 401 });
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

  if (!body.schoolName?.trim() || !body.principalName?.trim() || !body.leaderName?.trim()) {
    return NextResponse.json(
      { ok: false, error: "اسم المدرسة ومسمى قائد/ة المدرسة واسم منفذ/ة المبادرة حقول إلزامية" },
      { status: 400 },
    );
  }

  const [created] = await db
    .insert(initiatives)
    .values({
      slug: makeSlug(),
      manageToken: makeToken(),
      title: body.title?.trim() || "مبادرة يامال العز",
      region: body.region?.trim() || "",
      schoolName: body.schoolName.trim(),
      principalName: body.principalName.trim(),
      leaderName: body.leaderName.trim(),
      leaderRole: body.leaderRole?.trim() || "رائدة النشاط",
      audience: body.audience?.trim() || "للطالبات والطلاب",
      stage: body.stage?.trim() || "جميع المراحل الدراسية",
      principalTitle: body.principalTitle?.trim() || "قائدة المدرسة",
    })
    .returning();

  return NextResponse.json({ ok: true, initiative: created });
}
