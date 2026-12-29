import { NextResponse } from "next/server";
import { createOwnedCar, getSeller, listOwnedCars } from "@/lib/seller";

export async function GET() {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  try {
    const cars = await listOwnedCars(seller);
    return NextResponse.json({ ok: true, cars });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}

export async function POST(request) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const body = await request.json().catch(() => null);
  try {
    const car = await createOwnedCar(seller, body || {});
    return NextResponse.json({ ok: true, car }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
