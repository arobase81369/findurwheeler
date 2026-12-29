"use client";

import { useEffect, useId, useMemo, useState } from "react";

function isYes(row) {
  if (row.bool === true) return true;
  const value = String(row.value ?? "").trim().toLowerCase();
  return value === "true" || value === "yes" || value === "available";
}

function isNo(row) {
  if (row.bool === false) return true;
  const value = String(row.value ?? "").trim().toLowerCase();
  return value === "false" || value === "no" || value === "not available";
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Left tabs scroll the page to each specification group. */
export function SpecCategories({ groups }) {
  const uid = useId().replace(/:/g, "");
  const visibleGroups = useMemo(
    () => groups
      .map((group) => ({ ...group, rows: group.rows.filter((row) => !isNo(row)) }))
      .filter((group) => group.rows.length > 0),
    [groups],
  );
  const [active, setActive] = useState(visibleGroups[0]?.name || "");

  useEffect(() => {
    const nodes = visibleGroups
      .map((group) => document.getElementById(`${uid}-${slug(group.name)}`))
      .filter(Boolean);
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const name = hit?.target?.getAttribute("data-name");
        if (name) setActive(name);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.4] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [uid, visibleGroups]);

  if (visibleGroups.length === 0) return null;

  function jump(name) {
    document.getElementById(`${uid}-${slug(name)}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(name);
  }

  return (
    <div className="spec-categories">
      <div className="spec-categories__nav" role="tablist" aria-label="Specification categories">
        {visibleGroups.map((group) => (
          <button
            key={group.name}
            type="button"
            className={`spec-categories__tab${active === group.name ? " is-active" : ""}`}
            aria-current={active === group.name ? "true" : undefined}
            onClick={() => jump(group.name)}
          >
            {group.name}
          </button>
        ))}
      </div>
      <div className="spec-categories__panel spec-categories__panel--all">
        {visibleGroups.map((group) => (
          <section key={group.name} id={`${uid}-${slug(group.name)}`} data-name={group.name} className="spec-categories__section">
            <h3>{group.name}</h3>
            <ul className="spec-categories__rows">
              {group.rows.map((row) =>
                isYes(row) ? (
                  <li key={row.label} className="spec-categories__row spec-categories__row--check">
                    <span className="spec-categories__tick">✓</span>
                    <span>{row.label}</span>
                  </li>
                ) : (
                  <li key={row.label} className="spec-categories__row">
                    <span className="spec-categories__label">{row.label}</span>
                    <span className="spec-categories__value">{row.value}</span>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
