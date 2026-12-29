import { NextResponse } from "next/server";
import { deleteOwnedCar, getSeller, updateOwnedCar } from "@/lib/seller";

export async function PATCH(request, { params }) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  try {
    const car = await updateOwnedCar(seller, id, body || {});
    return NextResponse.json({ ok: true, car });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const { id } = await params;
  try {
    await deleteOwnedCar(seller, id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 500 });
  }
}
