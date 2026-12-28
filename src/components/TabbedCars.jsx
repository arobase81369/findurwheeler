import Link from "next/link";
import { CarCarousel } from "./CarCarousel";
import { CarTabs } from "./CarTabs";
import { Icon } from "./Icon";
import { SectionHeader } from "./SectionHeader";

const PER_TAB = 12;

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
    content:
      group.cars.length === 0 ? (
        <p className="tabs__empty">
          No cars in {group.label} yet.{" "}
          <Link href="/cars" className="text-link">
            Browse all cars
          </Link>
        </p>
      ) : (
        <>
          <CarCarousel cars={group.cars.slice(0, PER_TAB)} ariaLabel={`${group.label} cars`} />
          <p className="section-footer">
            <Link href={group.href} className="text-link">
              See all {group.cars.length} {group.cars.length === 1 ? "car" : "cars"}
              <span className="visually-hidden"> in {group.label}</span>
              <Icon name="arrow" size={16} />
            </Link>
          </p>
        </>
      ),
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
        <CarTabs label={tabsLabel} tabs={tabs} defaultIndex={defaultIndex} />
      </div>
    </section>
  );
}
