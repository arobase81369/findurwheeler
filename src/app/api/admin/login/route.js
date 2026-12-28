import { NextResponse } from "next/server";
import { adminCookieName, adminPassword } from "@/lib/admin";

export async function POST(request) {
  const expected = adminPassword();
  if (!expected) {
    return NextResponse.json(
      { ok: false, message: "ADMIN_PASSWORD is not set on the server." },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const password = String(body?.password ?? "");
  if (password !== expected) {
    return NextResponse.json({ ok: false, message: "Incorrect password." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName(), expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
