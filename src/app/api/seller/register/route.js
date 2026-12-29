import { NextResponse } from "next/server";
import { digits, registerSeller, setSellerCookie } from "@/lib/seller";

const PHONE = /^[6-9]\d{9}$/;

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const phone = digits(body?.phone);
  const name = String(body?.name || "").trim();
  const pin = String(body?.pin || "").trim();
  const city = String(body?.city || "").trim();
  if (name.length < 2) return NextResponse.json({ ok: false, message: "Enter your name." }, { status: 400 });
  if (!PHONE.test(phone)) return NextResponse.json({ ok: false, message: "Enter a valid 10-digit mobile number." }, { status: 400 });
  if (!/^\d{4}$/.test(pin)) return NextResponse.json({ ok: false, message: "PIN must be 4 digits." }, { status: 400 });
  try {
    const seller = await registerSeller({ name, phone, pin, city });
    return setSellerCookie(NextResponse.json({ ok: true, seller }), seller);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not register." }, { status: error.status || 500 });
  }
}
