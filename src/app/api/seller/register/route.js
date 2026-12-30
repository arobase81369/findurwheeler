import { NextResponse } from "next/server";
import { noStore } from "@/lib/session-cookie";
import { digits, registerSeller, setSellerCookie } from "@/lib/seller";

const PHONE = /^[6-9]\d{9}$/;

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const phone = digits(body?.phone);
  const password = String(body?.password || "");
  const city = String(body?.city || "").trim();
  if (name.length < 2) return NextResponse.json({ ok: false, message: "Enter your name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, message: "Enter a valid email." }, { status: 400 });
  if (!PHONE.test(phone)) return NextResponse.json({ ok: false, message: "Enter a valid 10-digit mobile number." }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ ok: false, message: "Password must be at least 6 characters." }, { status: 400 });
  try {
    const session = await registerSeller({ name, email, phone, password, city });
    return noStore(setSellerCookie(NextResponse.json({ ok: true, seller: session.seller }), session));
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not register." }, { status: error.status || 500 });
  }
}
