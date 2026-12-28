import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { updateDealer } from "@/lib/admin-api";

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  try {
    const payload = await updateDealer(id, body);
    return NextResponse.json({ ok: true, data: payload?.data ?? payload });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
