import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { saveDisplaySettings } from "@/lib/display-settings";

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  try {
    const settings = await saveDisplaySettings({
      sort: body.sort,
      featured: Array.isArray(body.featured) ? body.featured : String(body.featured || "").split(/[\s,]+/),
    });
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not save settings." }, { status: error.status || 500 });
  }
}
