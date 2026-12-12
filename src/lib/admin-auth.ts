import { createHash } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "eatizaz_admin";

/** مفتاح المدير — يُضبط من متغير البيئة ADMIN_KEY وله قيمة افتراضية للتجربة */
export function adminKey(): string {
  return process.env.ADMIN_KEY || "admin1234";
}

function sessionValue(): string {
  return createHash("sha256")
    .update(`${adminKey()}::eatizaz-platform-v1`)
    .digest("hex");
}

export async function createAdminSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === sessionValue();
}
