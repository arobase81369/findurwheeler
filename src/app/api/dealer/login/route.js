import { NextResponse } from "next/server";
import { loginDealer, setDealerCookie } from "@/lib/dealer-account";
import { noStore } from "@/lib/session-cookie";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!email || password.length < 6) {
    return noStore(NextResponse.json({ ok: false, message: "Enter your email and password." }, { status: 400 }));
  }
  try {
    const session = await loginDealer({ email, password });
    return noStore(setDealerCookie(NextResponse.json({ ok: true, dealer: session.dealer }), session));
  } catch (error) {
    return noStore(NextResponse.json({ ok: false, message: error.message || "Could not login." }, { status: error.status || 500 }));
  }
}
