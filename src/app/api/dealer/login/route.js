import { NextResponse } from "next/server";
import { loginDealer, setDealerCookie } from "@/lib/dealer-account";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!email || password.length < 6) {
    return NextResponse.json({ ok: false, message: "Enter your email and password." }, { status: 400 });
  }
  try {
    const session = await loginDealer({ email, password });
    return setDealerCookie(NextResponse.json({ ok: true, dealer: session.dealer }), session);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not login." }, { status: error.status || 500 });
  }
}
