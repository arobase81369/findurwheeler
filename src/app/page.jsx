import { HeroSlider } from "@/components/HeroSlider";
import { HomeBanners } from "@/components/HomeBanners";
import Link from "next/link";
import { BrandCard } from "@/components/BrandCard";
import { CompareSelector } from "@/components/CompareSelector";
import { Icon } from "@/components/Icon";
import { RefreshButton } from "@/components/RefreshButton";
import { SearchBox } from "@/components/SearchBox";
import { SectionHeader } from "@/components/SectionHeader";
import { StateMessage } from "@/components/StateMessage";
import { TabbedCars } from "@/components/TabbedCars";
import { CarCard } from "@/components/CarCard";
import { LatestNews } from "@/components/LatestNews";
import { UpcomingCard } from "@/components/UpcomingCard";
import { getBrands, getCars, getUpcomingCars } from "@/lib/cars";
import { getNews } from "@/lib/news";
import { BUDGETS, buildFacets, inBudget } from "@/lib/facets";
import { hrefWith } from "@/lib/listing";
import { getDisplaySettings, orderCars, pickFeatured } from "@/lib/display-settings";
import { SITE } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata() {
  const settings = await getDisplaySettings();
  const title = settings.seo?.title || `${SITE.name} — New Cars, Prices, Variants & Comparisons in India`;
  const description = settings.seo?.description || SITE.description;
  const keywords = settings.seo?.keywords || "new cars India, car prices, car comparison, EMI calculator, used cars, car dealers, FindUrWheeler";
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: "/" },
    openGraph: { title, description, url: SITE.url, type: "website", locale: "en_IN" },
  };
}

const NO_FILTERS = {};

const WHY = [
  { icon: "sliders", title: "Filters that fit how you shop", text: "Narrow cars by budget, brand, fuel, transmission, body type and seating." },
  { icon: "compare", title: "Side-by-side comparison", text: "Compare up to three cars and see exactly where they differ." },
  { icon: "rupee", title: "Prices at a glance", text: "Every car shows its price range in rupees, with lakh and crore formatting." },
  { icon: "gauge", title: "Mileage on every card", text: "See the mileage range next to the price before you open a car." },
  { icon: "calendar", title: "Upcoming launches", text: "Launch dates and prices are labelled as expected until they are announced." },
  { icon: "building", title: "Built for India", text: "Made for the Indian market, with an EMI estimate on every car page." },
];

export default async function HomePage() {
  const [carsResult, brandsResult, upcomingResult, news] = await Promise.allSettled([
    getCars(),
    getBrands(),
    getUpcomingCars(),
    getNews(),
  ]).then(([c, b, u, n]) => [c, b, u, n.status === "fulfilled" ? n.value : { ok: false, articles: [] }]);

  const cars = carsResult.status === "fulfilled" ? carsResult.value : null;
  const brands = brandsResult.status === "fulfilled" ? brandsResult.value : null;
  const upcoming = upcomingResult.status === "fulfilled" ? upcomingResult.value : { ok: false, cars: [] };

  const facets = cars ? buildFacets(cars) : null;
  const settings = await getDisplaySettings();
  const recommended = cars ? pickFeatured(cars, settings.featured) : [];
  const heroPicked = cars ? pickFeatured(cars, settings.hero) : [];
  const spotlight = (heroPicked.length ? heroPicked : recommended.length ? recommended : cars ? orderCars(cars, settings.sort) : []).slice(0, 8);

  const byPriceAsc = (a, b) => {
    const [first] = orderCars([a, b], settings.sort);
    if (first === a) return -1;
    if (first === b) return 1;
    return 0;
  };

  /** Title-case body labels so "sedan" and "Sedan" collapse into one tab. */
  const prettyBody = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return raw;
    const lower = raw.toLowerCase();
    const known = {
      hatchback: "Hatchback",
      sedan: "Sedan",
      coupe: "Coupe",
      suv: "SUV",
      mpv: "MPV",
      muv: "MUV",
      "off-road suv": "Off-road SUV",
      "pickup truck": "Pickup truck",
      "electric suv": "Electric SUV",
    };
    if (known[lower]) return known[lower];
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  /** Put preferred labels first (case-insensitive); keep relative order of the rest. */
  const preferFirst = (items, preferred) => {
    const rank = (value) => {
      const i = preferred.findIndex((p) => p.toLowerCase() === String(value).toLowerCase());
      return i === -1 ? preferred.length + 1 : i;
    };
    return [...items].sort((a, b) => rank(a.value ?? a.key) - rank(b.value ?? b.key));
  };

  const bodyGroups = facets
    ? (() => {
        const merged = new Map();
        for (const o of facets.bodyTypes) {
          const label = prettyBody(o.value);
          const key = label.toLowerCase();
          const prev = merged.get(key);
          const matched = cars.filter(
            (c) => prettyBody(c.bodyType).toLowerCase() === key,
          );
          if (prev) {
            prev.cars = matched.sort(byPriceAsc);
            prev.count = matched.length;
          } else {
            merged.set(key, {
              key: label,
              label,
              href: hrefWith(NO_FILTERS, { bodyType: o.value }),
              cars: matched.sort(byPriceAsc),
              count: matched.length,
            });
          }
        }
        return preferFirst([...merged.values()].map((g) => ({ value: g.label, ...g })), [
          "Hatchback",
          "SUV",
          "Sedan",
        ]).map(({ value: _v, count: _c, ...group }) => group);
      })()
    : [];
  const fuelGroups = facets
    ? preferFirst(
        facets.fuels.filter((o) => String(o.value).toLowerCase() !== "other"),
        ["Petrol", "Diesel", "CNG", "Electric"],
      ).map((o) => ({
        key: o.value,
        label: o.value,
        href: hrefWith(NO_FILTERS, { fuel: o.value }),
        cars: cars.filter((c) => c.fuels.includes(o.value)).sort(byPriceAsc),
      }))
    : [];
  const budgetGroups = cars
    ? BUDGETS.map((band) => ({
        key: band.slug,
        label: band.label,
        href: hrefWith(NO_FILTERS, { budget: band.slug }),
        cars: cars.filter((c) => inBudget(c, band)).sort(byPriceAsc),
      }))
    : [];

  const quick = facets
    ? [
        ...facets.budgets.filter((b) => b.count > 0).slice(0, 2).map((b) => ({ label: b.label, href: hrefWith(NO_FILTERS, { budget: b.slug }) })),
        ...facets.bodyTypes.slice(0, 1).map((o) => ({ label: o.value, href: hrefWith(NO_FILTERS, { bodyType: o.value }) })),
        ...facets.fuels.slice(0, 1).map((o) => ({ label: o.value, href: hrefWith(NO_FILTERS, { fuel: o.value }) })),
      ]
    : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: SITE.name,
                url: SITE.url,
                description: SITE.description,
                potentialAction: {
                  "@type": "SearchAction",
                  target: `${SITE.url}/cars?q={search_term_string}`,
                  "query-input": "required name=search_term_string",
                },
              },
              {
                "@type": "AutoDealer",
                name: SITE.name,
                url: SITE.url,
                description: SITE.description,
                areaServed: "IN",
              },
              {
                "@type": "ItemList",
                name: "Cars on FindUrWheeler",
                itemListElement: spotlight.slice(0, 8).map((car, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  url: `${SITE.url}/cars/${car.slug}`,
                  name: car.title,
                })),
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      {/* Hero */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              Find the <span>right car</span> for you
            </h1>
            <p className="hero__text">
              FindUrWheeler lists new and used cars in India with prices, mileage, comparisons, dealers and an EMI estimate.
            </p>

            <div className="hero__search">
              <SearchBox variant="hero" placeholder="Search cars" />
            </div>

            {quick.length > 0 ? (
              <ul className="quick-links" aria-label="Popular searches">
                {quick.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="quick-links__item">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}

            {cars ? (
              <dl className="stats">
                <div>
                  <dt>Cars</dt>
                  <dd>{cars.length}</dd>
                </div>
                {brands ? (
                  <div>
                    <dt>Brands</dt>
                    <dd>{brands.length}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Body types</dt>
                  <dd>{facets.bodyTypes.length}</dd>
                </div>
                <div>
                  <dt>Fuel types</dt>
                  <dd>{facets.fuels.length}</dd>
                </div>
              </dl>
            ) : null}
          </div>

          {spotlight.length ? <HeroSlider cars={spotlight} /> : null}
        </div>
      </section>

      <HomeBanners banners={settings.banners} slot={0} />

      {recommended.length ? (
        <section className="section" aria-labelledby="recommended-title">
          <div className="container">
            <SectionHeader id="recommended-title" title="Recommended cars" text="Picked by FindUrWheeler." href="/cars" linkLabel="All cars" />
            <ul className="car-grid">
              {recommended.map((car) => (
                <li key={car.slug}><CarCard car={car} /></li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="journey" aria-label="Start here">
        <div className="container journey__grid">
          <Link href="/cars" className="journey__card journey__card--lead">
            <span className="journey__kicker">Start here</span>
            <span className="journey__title">Find a car by budget, body or fuel</span>
            <span className="journey__text">Prices and mileage stay visible before you open a page.</span>
          </Link>
          <Link href="/used-cars" className="journey__card">
            <Icon name="car" size={22} />
            <span className="journey__title">Used cars</span>
            <span className="journey__text">Browse listings or sell your own car.</span>
          </Link>
          <Link href="/upcoming-cars" className="journey__card">
            <Icon name="calendar" size={22} />
            <span className="journey__title">Upcoming</span>
            <span className="journey__text">Expected launches, clearly labelled.</span>
          </Link>
        </div>
      </section>

      {/* Cars by body type / fuel type / budget: tabs on top, cars underneath */}
      {cars === null ? (
        <section className="page-section" aria-label="Cars">
          <div className="container">
            <StateMessage
              title="Something went wrong while loading cars."
              text="Please try again in a moment."
              action={<RefreshButton />}
            />
          </div>
        </section>
      ) : cars.length === 0 ? (
        <section className="page-section" aria-label="Cars">
          <div className="container">
            <StateMessage title="No cars found" text="No cars are available right now. Please check back soon." />
          </div>
        </section>
      ) : (
        <>
          <TabbedCars
            id="body-title"
            title="Browse cars by body type"
            text="Prices, mileage and fuel options for popular models on sale in India."
            href="/cars"
            linkLabel="View all cars"
            tabsLabel="Body type"
            groups={bodyGroups}
            preferredKey="Hatchback"
            tone="light"
          />
          <TabbedCars
            id="fuel-title"
            title="Browse cars by fuel type"
            text="Petrol, diesel, CNG and more, with mileage and pricing at a glance."
            href="/cars"
            linkLabel="All fuel types"
            tabsLabel="Fuel type"
            groups={fuelGroups}
            preferredKey="Petrol"
            tone="white"
          />
          <TabbedCars
            id="budget-title"
            title="Browse cars by budget"
            text="Pick a price band and see every car whose price range fits."
            href="/cars"
            linkLabel="All budgets"
            tabsLabel="Budget"
            groups={budgetGroups}
            tone="light"
          />
        </>
      )}

      <HomeBanners banners={settings.banners} slot={1} />

      {/* Upcoming */}
      <section className="page-section page-section--alt" aria-labelledby="upcoming-title">
        <div className="container">
        <SectionHeader
          id="upcoming-title"
          title="Upcoming cars"
          text="Launch dates and prices stay marked as expected until they are announced."
          href="/upcoming-cars"
          linkLabel="All upcoming cars"
        />
        {!upcoming.ok ? (
          <StateMessage title="Upcoming cars are unavailable right now." text="Please try again in a moment." action={<RefreshButton />} />
        ) : upcoming.cars.length === 0 ? (
          <StateMessage title="No upcoming cars available" text="No launches have been added yet. Browse the cars on sale instead." action={<Link href="/cars" className="btn btn--secondary">Browse cars</Link>} />
        ) : (
          <ul className="car-grid car-grid--three">
            {upcoming.cars.slice(0, 3).map((car) => (
              <li key={car.id || car.slug}>
                <UpcomingCard car={car} />
              </li>
            ))}
          </ul>
        )}
        </div>
      </section>

      {/* Brands */}
      {brands && brands.length > 0 ? (
        <section className="page-section" aria-labelledby="brands-title">
          <div className="container">
            <SectionHeader
              id="brands-title"
              title="Popular car brands"
              text="Browse models, prices and specifications brand by brand."
              href="/brands"
              linkLabel="All brands"
            />
            <ul className="brand-tiles">
              {brands.slice(0, 12).map((brand) => (
                <li key={brand.slug}>
                  <BrandCard brand={brand} variant="tile" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Compare */}
      {cars && cars.length >= 2 ? (
        <section className="container page-section page-section--tight" aria-labelledby="compare-title">
          <div className="compare-panel">
            <div className="compare-panel__copy">
              <h2 id="compare-title" className="compare-panel__title">
                Compare cars side by side
              </h2>
              <p className="compare-panel__text">
                Choose two or three cars to see price, mileage, fuel, transmission and seating together. Differences are highlighted.
              </p>
            </div>
            <CompareSelector cars={cars} slots={2} variant="dark" />
          </div>
        </section>
      ) : null}

      <HomeBanners banners={settings.banners} slot={2} />

      {/* News */}
      <LatestNews news={news} />

      <HomeBanners banners={settings.banners} slot={3} />

      {/* Why */}
      <section className="page-section page-section--alt" aria-labelledby="why-title">
        <div className="container">
          <SectionHeader id="why-title" title="Why FindUrWheeler" />
          <ul className="why-grid">
            {WHY.map((item) => (
              <li key={item.title} className="why-card">
                <span className="why-card__icon">
                  <Icon name={item.icon} size={22} />
                </span>
                <h3 className="why-card__title">{item.title}</h3>
                <p className="why-card__text">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
