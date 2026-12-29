import { NextResponse } from "next/server";
import { getSeller, uploadOwnedImage } from "@/lib/seller";

export async function POST(request, { params }) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const { id } = await params;
  const incoming = await request.formData();
  const file = incoming.get("image");
  if (!file || typeof file === "string") {
    return NextResponse.json({ ok: false, message: "Choose an image." }, { status: 400 });
  }
  const outbound = new FormData();
  outbound.append("image", file, file.name || "photo.jpg");
  if (incoming.get("is_primary")) outbound.append("is_primary", "1");
  try {
    const image = await uploadOwnedImage(id, outbound);
    return NextResponse.json({ ok: true, image });
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message || "Upload failed." }, { status: error.status || 500 });
  }
}
