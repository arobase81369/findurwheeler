import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { createDealer } from "@/lib/admin-api";

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  try {
    const payload = await createDealer(body);
    return NextResponse.json({ ok: true, data: payload?.data ?? payload });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
