import { NextResponse } from "next/server";
import { apiKey } from "@/lib/admin";
import { getSeller, ownedCar } from "@/lib/seller";

const API_BASE = process.env.FWY_API_BASE_URL ?? "https://arobasedesigns.in/wp-json/fwy/v1";

export async function POST(request, { params }) {
  const seller = await getSeller();
  if (!seller) return NextResponse.json({ ok: false, message: "Login required." }, { status: 401 });
  const key = apiKey();
  if (!key) return NextResponse.json({ ok: false, message: "FWY_API_KEY is not set." }, { status: 503 });
  const { id } = await params;
  try {
    await ownedCar(seller, id);
  } catch (error) {
    return NextResponse.json({ ok: false, message: error.message }, { status: error.status || 404 });
  }
  const incoming = await request.formData();
  const file = incoming.get("image");
  if (!file || typeof file === "string") {
    return NextResponse.json({ ok: false, message: "Choose an image." }, { status: 400 });
  }
  const outbound = new FormData();
  outbound.append("image", file, file.name || "photo.jpg");
  if (incoming.get("is_primary")) outbound.append("is_primary", "1");
  const response = await fetch(`${API_BASE}/used-cars/${id}/images`, {
    method: "POST",
    headers: { Accept: "application/json", "X-FWY-API-KEY": key },
    body: outbound,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    return NextResponse.json({ ok: false, message: payload?.message || "Upload failed." }, { status: response.status });
  }
  return NextResponse.json({ ok: true, image: payload.data });
}
