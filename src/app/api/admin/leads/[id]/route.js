import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { updateLead } from "@/lib/admin-api";

export async function PATCH(request, { params }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }
  try {
    const payload = await updateLead(id, body);
    return NextResponse.json({ ok: true, data: payload?.data ?? payload });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "Update failed." },
      { status: error.status || 500 },
    );
  }
}
