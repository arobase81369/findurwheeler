import { NextResponse } from "next/server";
import { clearDealerCookie } from "@/lib/dealer-account";

export async function POST() {
  return clearDealerCookie(NextResponse.json({ ok: true }));
}
