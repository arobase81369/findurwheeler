import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { adminGet, adminWrite, updateLead } from "@/lib/admin-api";

const STATUSES = new Set(["new", "contacted", "qualified", "converted", "lost", "closed"]);

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(Number).filter(Boolean))];
  const dealerIds = [...new Set((Array.isArray(body.dealerIds) ? body.dealerIds : []).map(Number).filter(Boolean))];
  const status = STATUSES.has(body.lead_status) ? body.lead_status : "";
  if (!ids.length || (!status && !dealerIds.length)) {
    return NextResponse.json({ ok: false, message: "Select leads and a status or dealer." }, { status: 400 });
  }

  try {
    for (const id of ids) {
      if (status) await updateLead(id, { lead_status: status });
      if (!dealerIds.length) continue;
      const payload = await adminGet(`/leads/${id}`);
      const lead = payload?.data || payload;
      const [first, ...rest] = dealerIds;
      await updateLead(id, { dealer_id: first, lead_status: status || "contacted" });
      for (const dealerId of rest) {
        await adminWrite("/leads", "POST", {
          customer_name: lead.customer_name || "Customer",
          phone: lead.phone,
          ...(lead.email ? { email: lead.email } : {}),
          city: lead.city || "",
          state: lead.state || "",
          source: "admin",
          lead_status: "contacted",
          dealer_id: dealerId,
          message: `Forwarded from lead #${id}. ${lead.car_name || ""} ${lead.message || ""}`.trim(),
        });
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not update leads." }, { status: error.status || 500 });
  }
}
