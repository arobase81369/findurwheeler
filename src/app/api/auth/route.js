import { NextResponse } from "next/server";
import { getUser } from "@/lib/user-session";
import { noStore, sessionCookieOptions } from "@/lib/session-cookie";

const PHONE = /^[6-9]\d{9}$/;

export const dynamic = "force-dynamic";

function cookie(response, user) {
  response.cookies.set("fwy_user", JSON.stringify(user), sessionCookieOptions(60 * 60 * 24 * 180));
  return noStore(response);
}

export async function GET() {
  return noStore(NextResponse.json({ user: await getUser() }));
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const phone = String(body?.phone ?? "").replace(/\D/g, "").slice(-10);
  const name = String(body?.name ?? "").trim().slice(0, 80);
  if (!PHONE.test(phone)) {
    return noStore(NextResponse.json({ ok: false, message: "Enter a valid 10-digit mobile number." }, { status: 400 }));
  }
  if (body?.mode === "register" && name.length < 2) {
    return noStore(NextResponse.json({ ok: false, message: "Enter your name to register." }, { status: 400 }));
  }
  return cookie(NextResponse.json({ ok: true, user: { phone, name } }), { phone, name });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("fwy_user", "", { path: "/", maxAge: 0 });
  return noStore(response);
}
