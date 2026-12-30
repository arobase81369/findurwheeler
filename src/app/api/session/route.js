import { NextResponse } from "next/server";
import { getDealer } from "@/lib/dealer-account";
import { getSeller } from "@/lib/seller";
import { noStore } from "@/lib/session-cookie";
import { getUser } from "@/lib/user-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const [user, seller, dealer] = await Promise.all([
    getUser().catch(() => null),
    getSeller().catch(() => null),
    getDealer().catch(() => null),
  ]);
  return noStore(NextResponse.json({
    user,
    seller: seller ? { id: seller.id, name: seller.name, email: seller.email } : null,
    dealer: dealer ? { id: dealer.id, name: dealer.name, email: dealer.email } : null,
  }));
}
