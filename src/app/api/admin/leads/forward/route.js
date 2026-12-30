import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { adminGet, adminWrite, updateLead } from "@/lib/admin-api";

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const id = Number(body.id);
  const dealerIds = [...new Set((Array.isArray(body.dealerIds) ? body.dealerIds : []).map(Number).filter(Boolean))];
  if (!id || !dealerIds.length) return NextResponse.json({ ok: false, message: "Choose at least one dealer." }, { status: 400 });

  try {
    const payload = await adminGet(`/leads/${id}`);
    const lead = payload?.data || payload;
    const [first, ...rest] = dealerIds;
    await updateLead(id, { dealer_id: first, lead_status: "contacted" });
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
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not forward this lead." }, { status: error.status || 500 });
  }
}
