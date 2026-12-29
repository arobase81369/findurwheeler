"use client";

import Link from "next/link";
import { CarCarousel } from "./CarCarousel";
import { CarTabs } from "./CarTabs";
import { Icon } from "./Icon";

/**
 * Homepage car tabs. The cars arrive as compact data and only the open panel is rendered,
 * which keeps dozens of hidden carousels out of the page HTML.
 * @param {{ label: string, defaultIndex: number, tabs: { key: string, label: string, href: string, total: number, cars: object[] }[] }} props
 */
export function HomeCarTabs({ label, defaultIndex, tabs }) {
  return (
    <CarTabs
      label={label}
      defaultIndex={defaultIndex}
      activeOnly
      tabs={tabs.map((tab) => ({
        key: tab.key,
        label: tab.label,
        content:
          tab.total === 0 ? (
            <p className="tabs__empty">
              No cars in {tab.label} yet.{" "}
              <Link href="/cars" className="text-link">
                Browse all cars
              </Link>
            </p>
          ) : (
            <>
              <CarCarousel cars={tab.cars} ariaLabel={`${tab.label} cars`} />
              <p className="section-footer">
                <Link href={tab.href} className="text-link">
                  See all {tab.total} {tab.total === 1 ? "car" : "cars"}
                  <span className="visually-hidden"> in {tab.label}</span>
                  <Icon name="arrow" size={16} />
                </Link>
              </p>
            </>
          ),
      }))}
    />
  );
}
