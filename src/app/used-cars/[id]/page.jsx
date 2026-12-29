import Link from "next/link";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/LeadForm";
import { carImage, featureList, formatInr, getUsedCar } from "@/lib/used-cars";

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const car = await getUsedCar(id);
    if (!car) return { title: "Used car" };
    return {
      title: `${car.title} used car`,
      description: `${car.title} in ${car.city || "India"} for ${formatInr(car.price)}.`,
    };
  } catch {
    return { title: "Used car" };
  }
}

export default async function UsedCarDetail({ params }) {
  const { id } = await params;
  let car = null;
  try {
    car = await getUsedCar(id);
  } catch {
    car = null;
  }
  if (!car || car.status !== "active") notFound();
  const images = car.images?.length ? car.images : carImage(car) ? [{ id: "primary", image_url: carImage(car) }] : [];
  const facts = [
    ["Price", formatInr(car.price)],
    ["Year", car.year || "—"],
    ["Km driven", car.mileage ? Number(car.mileage).toLocaleString("en-IN") : "—"],
    ["Fuel", car.fuel_type || "—"],
    ["Transmission", car.transmission || "—"],
    ["Body", car.body_type || "—"],
    ["Colour", car.color || "—"],
    ["Condition", car.condition || "—"],
    ["City", [car.city, car.state].filter(Boolean).join(", ") || "—"],
  ];

  return (
    <article className="container page-section used-detail">
      <p className="section-header__text"><Link href="/used-cars">Used cars</Link></p>
      <h1 className="section-header__title">{car.title}</h1>
      <p className="used-detail__price">{formatInr(car.price)}</p>
      {images.length ? (
        <ul className="used-gallery">
          {images.map((image) => (
            <li key={image.id}><img src={image.image_url} alt={image.alt_text || car.title} /></li>
          ))}
        </ul>
      ) : null}
      <dl className="facts">
        {facts.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {car.location_text ? <p>{car.location_text}</p> : null}
      {car.description ? <p className="used-detail__copy">{car.description}</p> : null}
      {featureList(car.features).length ? (
        <section>
          <h2>Specification</h2>
          <ul className="used-spec">
            {featureList(car.features).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ) : null}
      <section className="used-owner">
        <h2>Seller</h2>
        <p>{car.owner_name || "Owner"}{car.owner_city ? ` · ${car.owner_city}` : ""}</p>
        {car.owner_phone ? <a className="btn btn--secondary btn--sm" href={`tel:${car.owner_phone}`}>{car.owner_phone}</a> : null}
      </section>
      <section className="detail-section">
        <h2>Enquire about this car</h2>
        <LeadForm
          type="contact"
          source="used-car"
          carTitle={car.title}
          reference={`[used-car:${car.id}]`}
          submitLabel="Send enquiry"
        />
      </section>
    </article>
  );
}
