import { HomeCarTabs } from "./HomeCarTabs";
import { SectionHeader } from "./SectionHeader";

const PER_TAB = 12;

// Compact cards show no facts.
const NO_FACTS = [];

// One shared object per car, so a car shown in several tabs is sent to the browser once.
const cards = new WeakMap();
function toCardData(car) {
  if (!cards.has(car)) {
    const { id, slug, title, image, bodyType, modelYear, launchStatus, launchStatusLabel, startPriceLabel } = car;
    cards.set(car, { id, slug, title, image, bodyType, modelYear, launchStatus, launchStatusLabel, startPriceLabel, fuels: NO_FACTS, transmissions: NO_FACTS });
  }
  return cards.get(car);
}

/**
 * Section with heading, tabs, and a one-row carousel of cars for the active tab.
 * @param {{
 *   id: string, title: string, text: string, href: string, linkLabel: string, tabsLabel: string,
 *   groups: { key: string, label: string, href: string, cars: object[] }[],
 *   tone?: "light" | "white",
 *   preferredKey?: string,
 * }} props
 */
export function TabbedCars({
  id,
  title,
  text,
  href,
  linkLabel,
  tabsLabel,
  groups,
  tone = "light",
  preferredKey,
}) {
  if (groups.length === 0) return null;

  const tabs = groups.map((group) => ({
    key: group.key,
    label: group.label,
    href: group.href,
    total: group.cars.length,
    cars: group.cars.slice(0, PER_TAB).map(toCardData),
  }));

  let defaultIndex = 0;
  if (preferredKey) {
    const preferred = groups.findIndex(
      (g) => g.key.toLowerCase() === preferredKey.toLowerCase() && g.cars.length > 0,
    );
    if (preferred >= 0) defaultIndex = preferred;
    else {
      const firstWithCars = groups.findIndex((g) => g.cars.length > 0);
      defaultIndex = Math.max(0, firstWithCars);
    }
  } else {
    defaultIndex = Math.max(
      0,
      groups.findIndex((g) => g.cars.length > 0),
    );
  }

  return (
    <section className={`page-section${tone === "white" ? " page-section--alt" : ""}`} aria-labelledby={id}>
      <div className="container">
        <SectionHeader id={id} title={title} text={text} href={href} linkLabel={linkLabel} />
        <HomeCarTabs label={tabsLabel} tabs={tabs} defaultIndex={defaultIndex} />
      </div>
    </section>
  );
}
