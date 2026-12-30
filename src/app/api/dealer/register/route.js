import { NextResponse } from "next/server";
import { registerDealer, setDealerCookie } from "@/lib/dealer-account";
import { noStore } from "@/lib/session-cookie";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const dealer_name = String(body?.dealer_name || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const phone = String(body?.phone || "").trim();
  const password = String(body?.password || "");
  const city = String(body?.city || "").trim();
  const state = String(body?.state || "").trim();
  const contact_person = String(body?.contact_person || "").trim();
  const brand = String(body?.brand || "").trim();
  if (dealer_name.length < 2 || !email || phone.length < 8 || !city || !state || !brand || password.length < 6) {
    return NextResponse.json({ ok: false, message: "Dealership name, brand, email, phone, city, state and a password of at least 6 characters are required." }, { status: 400 });
  }
  try {
    const session = await registerDealer({ dealer_name, email, phone, password, city, state, contact_person, brands: [brand] });
    return noStore(setDealerCookie(NextResponse.json({ ok: true, dealer: session.dealer }), session));
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not register." }, { status: error.status || 500 });
  }
}
