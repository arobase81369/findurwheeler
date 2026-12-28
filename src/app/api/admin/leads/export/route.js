import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { getAdminLeads } from "@/lib/admin-api";

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }
  try {
    const leads = await getAdminLeads();
    const headers = ["id", "customer_name", "email", "phone", "lead_type", "car_name", "brand_name", "city", "state", "status", "source", "created_at"];
    const lines = [headers.join(",")];
    for (const row of leads) {
      lines.push(headers.map((key) => csvEscape(row[key])).join(","));
    }
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=leads.csv",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: error.message || "Could not export leads." },
      { status: error.status || 500 },
    );
  }
}
