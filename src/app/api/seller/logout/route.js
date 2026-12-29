import { NextResponse } from "next/server";
import { clearSellerCookie } from "@/lib/seller";

export async function POST() {
  return clearSellerCookie(NextResponse.json({ ok: true }));
}
