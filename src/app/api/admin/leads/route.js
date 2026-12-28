import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getAdminLeads } from "@/lib/admin-api";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const leads = await getAdminLeads();
    return NextResponse.json({ ok: true, data: leads });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "Could not load leads." },
      { status: error.status || 500 },
    );
  }
}
