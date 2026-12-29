import { NextResponse } from "next/server";
import { getDealer, setDealerCookie, updateDealerProfile } from "@/lib/dealer-account";
import { cookies } from "next/headers";

export async function PATCH(request) {
  const dealer = await getDealer();
  if (!dealer) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  try {
    const next = await updateDealerProfile({
      dealer_name: body.dealer_name,
      contact_person: body.contact_person,
      phone: body.phone,
      city: body.city,
      state: body.state,
    });
    const token = (await cookies()).get("fwy_dealer_token")?.value || "";
    return setDealerCookie(NextResponse.json({ ok: true, dealer: next }), { token, dealer: next });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
