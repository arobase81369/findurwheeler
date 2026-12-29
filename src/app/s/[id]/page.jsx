import Link from "next/link";
import { notFound } from "next/navigation";
import { carImage, formatInr, getUsedCars } from "@/lib/used-cars";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

async function sellerCars(id) {
  const cars = [];
  for (let page = 1; page <= 5; page += 1) {
    const result = await getUsedCars({ page, per_page: 100 });
    cars.push(...result.cars.filter((car) => String(car.seller_id) === String(id) && (car.status || "active") === "active"));
    const pages = Number(result.pagination?.pages || 1);
    if (page >= pages) break;
  }
  return cars;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: "Cars for sale",
    description: "Used cars listed by this seller on FindUrWheeler.",
    alternates: { canonical: `/s/${id}` },
  };
}

export default async function SellerStorePage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(String(id))) notFound();
  const cars = await sellerCars(id);
  const seller = cars[0]?.owner_name || "Seller";
  const city = cars[0]?.city || "";

  return (
    <section className="container page-section">
      <p className="section-header__text"><Link href="/used-cars">Used cars</Link></p>
      <header className="section-header">
        <h1 className="section-header__title">{seller}'s cars</h1>
        <p className="section-header__text">
          {cars.length ? `${cars.length} car${cars.length === 1 ? "" : "s"} for sale${city ? ` in ${city}` : ""}.` : "No active cars on this link yet."}
        </p>
      </header>
      {cars.length ? (
        <ul className="used-grid">
          {cars.map((car) => (
            <li key={car.id}>
              <Link href={`/used-cars/${car.id}`} className="used-card">
                {carImage(car) ? <img src={carImage(car)} alt="" /> : <span className="used-card__ph">No photo</span>}
                <div>
                  <strong>{car.title}</strong>
                  <span className="used-card__price">{formatInr(car.price)}</span>
                  <span>{[car.year, car.city, car.fuel_type].filter(Boolean).join(" · ")}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">Ask the seller to publish a car, then open this page again. <Link href={SITE.url}>Browse FindUrWheeler</Link>.</p>
      )}
    </section>
  );
}
