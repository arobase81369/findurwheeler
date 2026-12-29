import { NextResponse } from "next/server";
import { digits, loginSeller, setSellerCookie } from "@/lib/seller";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const phone = digits(body?.phone);
  const pin = String(body?.pin || "").trim();
  if (!/^[6-9]\d{9}$/.test(phone) || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ ok: false, message: "Enter your mobile number and 4-digit PIN." }, { status: 400 });
  }
  try {
    const seller = await loginSeller({ phone, pin });
    return setSellerCookie(NextResponse.json({ ok: true, seller }), seller);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not login." }, { status: error.status || 500 });
  }
}
