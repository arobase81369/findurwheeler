import { NextResponse } from "next/server";
import { getUser } from "@/lib/user-session";

const PHONE = /^[6-9]\d{9}$/;

function cookie(response, user) {
  response.cookies.set("fwy_user", encodeURIComponent(JSON.stringify(user)), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return response;
}

export async function GET() {
  return NextResponse.json({ user: await getUser() });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const phone = String(body?.phone ?? "").replace(/\D/g, "").slice(-10);
  const name = String(body?.name ?? "").trim().slice(0, 80);
  if (!PHONE.test(phone)) {
    return NextResponse.json({ ok: false, message: "Enter a valid 10-digit mobile number." }, { status: 400 });
  }
  if (body?.mode === "register" && name.length < 2) {
    return NextResponse.json({ ok: false, message: "Enter your name to register." }, { status: 400 });
  }
  return cookie(NextResponse.json({ ok: true, user: { phone, name } }), { phone, name });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("fwy_user", "", { path: "/", maxAge: 0 });
  return response;
}
