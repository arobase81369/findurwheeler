import Image from "next/image";
import Link from "next/link";
import { CompareToggle } from "./CompareToggle";
import { Icon } from "./Icon";
import { WishlistButton } from "./WishlistButton";

const join = (values) => (values.length ? values.join(" / ") : "");

/**
 * Car card matching site design:
 * - media with body-type + year pills and compare control
 * - title, price (or “Price unavailable”)
 * - optional facts row (listing cards)
 * - “View details” pill button
 *
 * @param {{ car: object, headingLevel?: "h2" | "h3", compact?: boolean }} props
 *   compact: homepage carousel — same chrome, no mileage/fuel/transmission row
 */
export function CarCard({ car, headingLevel: Heading = "h3", compact = false }) {
  const notLaunched = car.launchStatus && car.launchStatus !== "launched";

  const facts = [
    { icon: "gauge", label: "Mileage", value: car.mileageLabel },
    { icon: "fuel", label: "Fuel", value: join(car.fuels) },
    { icon: "sliders", label: "Transmission", value: join(car.transmissions) },
  ];

  const hasPrice = Boolean(car.startPriceLabel || car.priceLabel);
  const priceMain = car.startPriceLabel || car.priceLabel;
  const priceNote =
    car.startPriceLabel && car.maxPriceLabel && car.maxPriceLabel !== car.startPriceLabel
      ? `Starting price · up to ${car.maxPriceLabel}`
      : car.startPriceLabel
        ? "Starting price"
        : null;

  return (
    <article className={`cc${compact ? " cc--compact" : ""}`}>
      <div className="cc__media">
        {car.image ? (
          <Image
            src={car.image}
            alt=""
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 85vw"
            className="cc__img"
          />
        ) : (
          <span className="cc__placeholder">
            <Icon name="car" size={40} />
            <span>No Image Available</span>
          </span>
        )}

        {notLaunched ? (
          <span className="cc__pill cc__pill--left cc__pill--accent">{car.launchStatusLabel}</span>
        ) : car.bodyType ? (
          <span className="cc__pill cc__pill--left">{car.bodyType}</span>
        ) : null}

        {car.modelYear ? (
          <span className="cc__pill cc__pill--right">
            <Icon name="calendar" size={14} />
            {car.modelYear}
          </span>
        ) : null}

        <div className="cc__wish">
          <WishlistButton car={car} className="wish-btn--icon" />
        </div>
        <div className="cc__compare">
          <CompareToggle slug={car.slug} title={car.title} size="float" />
        </div>
      </div>

      <div className="cc__body">
        <Heading className="cc__title">
          <Link href={`/cars/${car.slug}`} className="cc__link">
            {car.title}
          </Link>
        </Heading>

        {hasPrice ? (
          <>
            <p className="cc__price">{priceMain}</p>
            {!compact && priceNote ? <p className="cc__note">{priceNote}</p> : null}
          </>
        ) : (
          <p className="cc__price cc__price--missing">Price unavailable</p>
        )}

        {!compact ? (
          <ul className="cc__facts">
            {facts.map((fact) => (
              <li key={fact.label} className="cc__fact">
                <Icon name={fact.icon} size={20} />
                <span className="visually-hidden">{fact.label}: </span>
                <span className="cc__fact-value">{fact.value || "—"}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <span className="cc__cta" aria-hidden="true">
          View details
        </span>
      </div>
    </article>
  );
}
