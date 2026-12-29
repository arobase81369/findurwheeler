import { NextResponse } from "next/server";
import { getBrands } from "@/lib/cars";

export async function GET() {
  try {
    const brands = await getBrands();
    return NextResponse.json({
      brands: brands.map((brand) => ({ name: brand.name, slug: brand.slug })).sort((a, b) => a.name.localeCompare(b.name)),
    });
  } catch {
    return NextResponse.json({ brands: [] });
  }
}
