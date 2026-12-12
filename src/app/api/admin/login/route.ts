import { NextResponse } from "next/server";
import { adminKey, createAdminSession } from "@/lib/admin-auth";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { key?: string };
    if (!body.key || body.key !== adminKey()) {
      return NextResponse.json({ ok: false, error: "مفتاح الدخول غير صحيح" }, { status: 401 });
    }
    await createAdminSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "طلب غير صالح" }, { status: 400 });
  }
}
