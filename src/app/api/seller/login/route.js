import { NextResponse } from "next/server";
import { noStore } from "@/lib/session-cookie";
import { loginSeller, setSellerCookie } from "@/lib/seller";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!email || password.length < 6) {
    return noStore(NextResponse.json({ ok: false, message: "Enter your email and password." }, { status: 400 }));
  }
  try {
    const session = await loginSeller({ email, password });
    return noStore(setSellerCookie(NextResponse.json({ ok: true, seller: session.seller }), session));
  } catch (error) {
    return noStore(NextResponse.json({ ok: false, message: error.message || "Could not login." }, { status: error.status || 500 }));
  }
}
