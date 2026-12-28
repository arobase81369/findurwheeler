import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getAdminUsers } from "@/lib/admin-api";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  try {
    const data = await getAdminUsers();
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
