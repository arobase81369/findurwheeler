import { NextResponse } from "next/server";
import { deleteOwnedImage, getSeller } from "@/lib/seller";

export async function DELETE(_request, { params }) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const { id, imageId } = await params;
  try {
    await deleteOwnedImage(id, imageId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Could not delete image." }, { status: error.status || 500 });
  }
}
