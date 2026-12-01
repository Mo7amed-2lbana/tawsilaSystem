import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return { session: null, response: NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 }) };
  if (session.role !== "admin") return { session: null, response: NextResponse.json({ error: "ليس لديك صلاحية لتنفيذ هذا الإجراء" }, { status: 403 }) };
  return { session, response: null };
}
