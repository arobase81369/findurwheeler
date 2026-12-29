import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminWrite } from "@/lib/admin-api";
import { getDealer, setDealerCookie, updateDealerProfile } from "@/lib/dealer-account";

export async function PATCH(request) {
  const dealer = await getDealer();
  if (!dealer) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const fields = {
    dealer_name: body.dealer_name,
    contact_person: body.contact_person,
    phone: body.phone,
    city: body.city,
    state: body.state,
    address: body.address,
    pincode: body.pincode,
    website_url: body.website_url,
    description: body.description,
    brands: String(body.brands || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    status: "active",
  };
  try {
    const next = await updateDealerProfile(fields);
    try {
      await adminWrite(`/dealers/${dealer.id}`, "PATCH", fields);
    } catch {
      /* Account update already wrote the public dealer row. */
    }
    const token = (await cookies()).get("fwy_dealer_token")?.value || "";
    return setDealerCookie(NextResponse.json({ ok: true, dealer: next }), { token, dealer: { ...dealer, ...next } });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
