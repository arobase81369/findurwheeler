import { getBrands, getCars } from "@/lib/cars";

const EMPTY = { cars: [], brands: [] };

/** Suggestions from the cached catalogue. Does not call WordPress per keystroke. */
export async function GET(request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 60).toLowerCase();
  if (q.length < 2) return Response.json(EMPTY);

  try {
    const [cars, brands] = await Promise.all([getCars(), getBrands()]);
    return Response.json({
      cars: cars
        .filter((car) => `${car.title} ${car.brand}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((car) => ({ slug: car.slug, title: car.title })),
      brands: brands
        .filter((brand) => brand.name.toLowerCase().includes(q))
        .slice(0, 4)
        .map((brand) => ({ slug: brand.slug, name: brand.name })),
    });
  } catch {
    return Response.json(EMPTY);
  }
}
