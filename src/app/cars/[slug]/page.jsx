import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CarCard } from "@/components/CarCard";
import { CarSlides } from "@/components/CarSlides";
import { CompareToggle } from "@/components/CompareToggle";
import { FaqList, FeatureGroups, SpecGroups } from "@/components/DetailSections";
import { EmiCalculator } from "@/components/EmiCalculator";
import { Icon } from "@/components/Icon";
import { PricePosition } from "@/components/PricePosition";
import { ShareButton } from "@/components/ShareButton";
import { StateMessage } from "@/components/StateMessage";
import { OnRoadPriceSection } from "@/components/OnRoadPriceSection";
import { VariantExplorer } from "@/components/VariantExplorer";
import { VariantSpecsSection } from "@/components/VariantSpecsSection";
import { LeadCta } from "@/components/LeadCta";
import { WishlistButton } from "@/components/WishlistButton";
import { getBrands, getCarDetail, getCars } from "@/lib/cars";
import { getDealers } from "@/lib/dealers";
import { toDetail } from "@/lib/detail-model";
import { SITE } from "@/lib/site";

async function loadCar(slug) {
  const cars = await getCars();
  return { cars, car: cars.find((c) => c.slug === slug) ?? null };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  let car;
  try {
    car = (await loadCar(slug)).car;
  } catch {
    return { title: "Car details" };
  }
  if (!car) return { title: "Car not found", robots: { index: false } };

  const rawDetail = await getCarDetail(car.id);
  const detail = toDetail(rawDetail);

  const year = car.modelYear ? ` ${car.modelYear}` : "";
  const facts = [
    car.priceLabel ? `Price range ${car.priceLabel}` : null,
    car.mileageLabel ? `mileage ${car.mileageLabel}` : null,
    car.fuels.length ? `fuel: ${car.fuels.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  // Prefer SEO fields from the API when present; fall back to a generated title/description.
  const title = detail.seo?.title || `${car.title}${year} — Price, Mileage & Details in India`;
  const description =
    detail.seo?.description || `${car.title}${year}${car.bodyType ? ` ${car.bodyType}` : ""} in India.${facts ? ` ${facts}.` : ""}`;

  return {
    title,
    description,
    alternates: { canonical: `/cars/${car.slug}` },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: "en_IN",
      title,
      description,
      url: `/cars/${car.slug}`,
      images: car.image ? [{ url: car.image, alt: car.title }] : undefined,
    },
  };
}

function Fact({ icon, label, children }) {
  return (
    <div className="facts__item">
      <span className="facts__icon" aria-hidden="true"><Icon name={icon} size={18} /></span>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const Missing = () => <span className="facts__missing">Not available</span>;

export default async function CarDetailPage({ params }) {
  const { slug } = await params;
  const { cars, car } = await loadCar(slug);
  if (!car) notFound();

  const [rawDetail, brands, allDealers] = await Promise.all([
    getCarDetail(car.id),
    getBrands().catch(() => []),
    getDealers().catch(() => []),
  ]);
  const detail = toDetail(rawDetail);
  const colorNote = detail.colors.length === 1 ? "1 colour available" : `${detail.colors.length} colours available`;
  const brand = brands.find((b) => b.slug === car.brandSlug) ?? null;
  const brandName = (brand?.name || car.brand || "").toLowerCase();
  const matchedDealers = brandName
    ? allDealers.filter((dealer) =>
        dealer.brands.some((item) => {
          const value = item.toLowerCase().trim();
          if (value.length < 3) return false;
          return value.includes(brandName) || brandName.includes(value);
        }),
      )
    : [];
  const dealers = (matchedDealers.length ? matchedDealers : allDealers).slice(0, 4);

  const sameBody = car.bodyType ? cars.filter((c) => c.slug !== car.slug && c.bodyType === car.bodyType) : [];
  const similar = (sameBody.length ? sameBody : cars.filter((c) => c.slug !== car.slug && car.brandSlug && c.brandSlug === car.brandSlug)).slice(0, 4);

  const hasExtras = Boolean(detail.variants.length || detail.specs.length || detail.features.length || detail.faqs.length);

  const pricedVariants = detail.variants.some((v) => v.priceValue);
  const variantSpecs = detail.variants.some((v) => v.groups.length > 0);

  const sections = [
    { id: "overview", label: "Overview", show: true },
    { id: "price", label: "Price and EMI", show: car.priceMin != null },
    { id: "variants", label: "Variants", show: detail.variants.length > 0 },
    { id: "onroad", label: "On-road price", show: pricedVariants },
    { id: "variant-specs", label: "Specifications & features", show: variantSpecs },
    { id: "specs", label: "Specifications", show: detail.specs.length > 0 },
    { id: "features", label: "Features", show: detail.features.length > 0 },
    { id: "faqs", label: "FAQs", show: detail.faqs.length > 0 },
    { id: "dealers", label: "Dealers", show: true },
    { id: "similar", label: "Similar cars", show: similar.length > 0 },
  ].filter((s) => s.show);

  const carLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.title,
    brand: car.brand ? { "@type": "Brand", name: car.brand } : undefined,
    image: car.image || undefined,
    description: detail.description || undefined,
    url: `${SITE.url}/cars/${car.slug}`,
    vehicleModelDate: car.modelYear || undefined,
    bodyType: car.bodyType || undefined,
    fuelType: car.fuels.length ? car.fuels.join(", ") : undefined,
    vehicleTransmission: car.transmissions.length ? car.transmissions.join(", ") : undefined,
    seatingCapacity: car.seats || undefined,
    offers: car.priceMin != null
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: car.priceMin,
          highPrice: car.priceMax ?? car.priceMin,
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(carLd).replace(/</g, "\\u003c") }} />
      <div className="container detail-top">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "New Cars", href: "/cars" }, { label: car.title }]} />

        <div className="detail">
          <div className="detail__media-col">
            <CarSlides images={[car.image].filter(Boolean)} title={car.title} />
          </div>

          <div className="detail__summary">
            {car.brand ? (
              <p className="detail__brand">
                {car.brandSlug ? <Link href={`/brands/${car.brandSlug}`}>{car.brand}</Link> : car.brand}
              </p>
            ) : null}
            <h1 className="detail__title">
              {car.title}
              {car.modelYear ? <span className="detail__year"> {car.modelYear}</span> : null}
            </h1>

            <ul className="badges">
              {car.bodyType ? <li className="badge">{car.bodyType}</li> : null}
              {car.segment ? <li className="badge">{car.segment}</li> : null}
              {car.launchStatusLabel ? <li className="badge badge--accent">{car.launchStatusLabel}</li> : null}
              {car.statusLabel ? <li className="badge">{car.statusLabel}</li> : null}
            </ul>

            <p className="detail__price">{car.priceLabel ?? "Price unavailable"}</p>
            <p className="detail__label">Price range</p>

            <dl className="detail__specs">
              <div>
                <dt><Icon name="gauge" size={16} /> Mileage</dt>
                <dd>{car.mileageLabel ?? "Not available"}</dd>
              </div>
              <div>
                <dt><Icon name="users" size={16} /> Seating</dt>
                <dd>{car.seats ? `${car.seats} seats` : "Not available"}</dd>
              </div>
              <div>
                <dt><Icon name="fuel" size={16} /> Fuel</dt>
                <dd>{car.fuels.length ? car.fuels.join(", ") : "Not available"}</dd>
              </div>
              <div>
                <dt><Icon name="gear" size={16} /> Transmission</dt>
                <dd>{car.transmissions.length ? car.transmissions.join(", ") : "Not available"}</dd>
              </div>
            </dl>

            <div className="detail__actions">
              <WishlistButton car={car} />
              <CompareToggle slug={car.slug} title={car.title} size="lg" />
              <ShareButton title={car.title} />
            </div>
          </div>
        </div>
      </div>

      <nav className="subnav" aria-label="On this page">
        <ul className="container subnav__list">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="subnav__link">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container detail-body">
        <section id="overview" className="detail-section" aria-labelledby="overview-title">
          <h2 id="overview-title" className="section-header__title">Overview</h2>
          {detail.description ? <p className="detail__description">{detail.description}</p> : null}
          <dl className="facts">
            <Fact icon="rupee" label="Price range">{car.priceLabel ?? <Missing />}</Fact>
            <Fact icon="gauge" label="Mileage">{car.mileageLabel ?? <Missing />}</Fact>
            <Fact icon="fuel" label="Fuel types">{car.fuels.length ? car.fuels.join(", ") : <Missing />}</Fact>
            <Fact icon="gear" label="Transmission">{car.transmissions.length ? car.transmissions.join(", ") : <Missing />}</Fact>
            <Fact icon="car" label="Body type">{car.bodyType || <Missing />}</Fact>
            <Fact icon="car" label="Segment">{car.segment || <Missing />}</Fact>
            <Fact icon="users" label="Seating capacity">{car.seats ? `${car.seats} seats` : <Missing />}</Fact>
            <Fact icon="calendar" label="Model year">{car.modelYear || <Missing />}</Fact>
            <Fact icon="calendar" label="Launch status">{car.launchStatusLabel || <Missing />}</Fact>
            <Fact icon="calendar" label="Launch date">{car.launchDate || <Missing />}</Fact>
            <Fact icon="check" label="Availability">{car.statusLabel || <Missing />}</Fact>
            {brand?.country ? <Fact icon="building" label="Brand origin">{brand.country}</Fact> : null}
          </dl>
        </section>

        <LeadCta
          carSlug={car.slug}
          carTitle={car.title}
          carId={car.id ? String(car.id) : undefined}
          brand={car.brand}
          priceLabel={car.priceLabel}
        />

        {(detail.highlights.length > 0 || detail.pros.length > 0 || detail.cons.length > 0) ? (
          <section className="detail-section" aria-labelledby="highlights-title">
            <h2 id="highlights-title" className="section-header__title">Highlights</h2>
            {detail.highlights.length > 0 ? (
              <ul className="chips" aria-label="Highlights">
                {detail.highlights.map((item) => (
                  <li key={item} className="chip">{item}</li>
                ))}
              </ul>
            ) : null}

            {detail.pros.length > 0 || detail.cons.length > 0 ? (
              <div className="pros-cons">
                {detail.pros.length > 0 ? (
                  <div className="pros-cons__col pros-cons__col--pros">
                    <h3 className="pros-cons__title">Pros</h3>
                    <ul>
                      {detail.pros.map((item) => (
                        <li key={item}><Icon name="check" size={16} />{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {detail.cons.length > 0 ? (
                  <div className="pros-cons__col pros-cons__col--cons">
                    <h3 className="pros-cons__title">Cons</h3>
                    <ul>
                      {detail.cons.map((item) => (
                        <li key={item}><Icon name="x" size={16} />{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {detail.colors.length > 0 ? (
          <section className="detail-section" aria-labelledby="colors-title">
            <h2 id="colors-title" className="section-header__title">Available colours</h2>
            <p className="section-header__text">{colorNote}</p>
            <ul className="colors">
              {detail.colors.map((color) => (
                <li key={color.name} className="colors__item">
                  <span
                    className="colors__swatch"
                    style={color.hex ? { backgroundColor: color.hex } : undefined}
                    aria-hidden="true"
                  />
                  <span className="colors__name">{color.name}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {car.priceMin != null ? (
          <section id="price" className="detail-section" aria-labelledby="price-title">
            <h2 id="price-title" className="section-header__title">Price and EMI</h2>
            <PricePosition car={car} cars={cars} />
            <EmiCalculator defaultPrice={car.priceMin} />
          </section>
        ) : null}

        {detail.variants.length > 0 ? (
          <section id="variants" className="detail-section" aria-labelledby="variants-title">
            <VariantExplorer title={car.title} variants={detail.variants} />
          </section>
        ) : null}

        {pricedVariants ? (
          <section id="onroad" className="detail-section" aria-labelledby="onroad-title">
            <h2 id="onroad-title" className="section-header__title">On-road price in Hyderabad</h2>
            <p className="section-header__text">Choose a variant to see its estimated on-road price.</p>
            <OnRoadPriceSection variants={detail.variants} />
          </section>
        ) : null}

        {variantSpecs ? (
          <section id="variant-specs" className="detail-section" aria-labelledby="variant-specs-title">
            <h2 id="variant-specs-title" className="section-header__title">Specifications &amp; features</h2>
            <p className="section-header__text">Choose a variant to see its full specifications and included features.</p>
            <VariantSpecsSection variants={detail.variants} />
          </section>
        ) : null}

        {detail.specs.length > 0 ? (
          <section id="specs" className="detail-section" aria-labelledby="specs-title">
            <h2 id="specs-title" className="section-header__title">Specifications</h2>
            <SpecGroups groups={detail.specs} />
          </section>
        ) : null}

        {detail.features.length > 0 ? (
          <section id="features" className="detail-section" aria-labelledby="features-title">
            <h2 id="features-title" className="section-header__title">Features</h2>
            <FeatureGroups groups={detail.features} />
          </section>
        ) : null}

        {detail.faqs.length > 0 ? (
          <section id="faqs" className="detail-section" aria-labelledby="faqs-title">
            <h2 id="faqs-title" className="section-header__title">Frequently asked questions</h2>
            <FaqList faqs={detail.faqs} />
          </section>
        ) : null}

        {!hasExtras ? (
          <section className="detail-section">
            <StateMessage
              title="Variants, specifications and features"
              text="These details are not available for this car yet. They will appear here once they are added."
            />
          </section>
        ) : null}

        {brand ? (
          <section className="detail-section" aria-label={`About ${brand.name}`}>
            <div className="brand-strip">
              <div>
                <p className="brand-strip__name">{brand.name}</p>
                <p className="brand-strip__meta">
                  {brand.carCount} {brand.carCount === 1 ? "model" : "models"} on FindUrWheeler
                  {brand.country ? ` · ${brand.country}` : ""}
                </p>
              </div>
              <div className="brand-strip__actions">
                <Link href={`/brands/${brand.slug}`} className="btn btn--secondary btn--sm">
                  View all {brand.name} cars
                </Link>
                {brand.website ? (
                  <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-link">
                    Brand website <Icon name="external" size={16} />
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        <section id="dealers" className="detail-section" aria-labelledby="dealers-title">
          <h2 id="dealers-title" className="section-header__title">
            {matchedDealers.length ? `${brand?.name || car.brand} dealers` : "Dealers"}
          </h2>
          <p className="section-header__text">
            {matchedDealers.length
              ? "Dealerships that list this brand."
              : "No dealer is tagged with this brand yet. These are other dealers on FindUrWheeler."}
          </p>
          {dealers.length ? (
            <ul className="detail-dealers">
              {dealers.map((dealer) => (
                <li key={dealer.id} className="detail-dealer">
                  <span className="detail-dealer__icon" aria-hidden="true"><Icon name="building" size={18} /></span>
                  <div>
                    <p className="detail-dealer__name">{dealer.name}</p>
                    <p className="detail-dealer__meta">
                      <Icon name="pin" size={14} />
                      {[dealer.city, dealer.state].filter(Boolean).join(", ") || "Location not listed"}
                    </p>
                    {dealer.phone ? (
                      <a className="detail-dealer__meta" href={`tel:${dealer.phone}`}>
                        <Icon name="phone" size={14} />
                        {dealer.phone}
                      </a>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="section-header__text">No dealers have been added yet.</p>
          )}
          <Link href="/dealers" className="btn btn--secondary btn--sm">Find a dealer</Link>
        </section>

        {similar.length > 0 ? (
          <section id="similar" className="detail-section" aria-labelledby="similar-title">
            <h2 id="similar-title" className="section-header__title">
              {sameBody.length ? `More ${car.bodyType} cars` : `More from ${car.brand}`}
            </h2>
            <ul className="chips chips--links">
              {similar.slice(0, 3).map((other) => (
                <li key={other.slug}>
                  <Link className="chip chip--link" href={`/compare?cars=${car.slug},${other.slug}`}>
                    {car.title} vs {other.title}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="car-grid">
              {similar.map((c) => (
                <li key={c.id || c.slug}>
                  <CarCard car={c} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
