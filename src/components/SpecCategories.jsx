"use client";

import { useId, useState } from "react";
import { Icon } from "./Icon";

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

/**
 * Specification categories with a sticky side nav and a scrolling panel.
 * @param {{ groups: { name: string, rows: { label: string, value: string, bool: boolean | null }[] }[] }} props
 */
export function SpecCategories({ groups }) {
  const uid = useId();
  const visibleGroups = groups
    .map((group) => ({ ...group, rows: group.rows.filter((row) => !isNo(row)) }))
    .filter((group) => group.rows.length > 0);

  const [selected, setSelected] = useState(0);
  if (visibleGroups.length === 0) return null;

  const active = visibleGroups[Math.min(selected, visibleGroups.length - 1)];

  function onKeyDown(event) {
    const last = visibleGroups.length - 1;
    let next = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = selected === last ? 0 : selected + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = selected === 0 ? last : selected - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    setSelected(next);
  }

  return (
    <div className="spec-categories">
      <div role="tablist" aria-label="Specification categories" className="spec-categories__nav" onKeyDown={onKeyDown}>
        {visibleGroups.map((group, index) => (
          <button
            key={group.name}
            type="button"
            role="tab"
            id={`${uid}-tab-${index}`}
            aria-selected={index === selected}
            aria-controls={`${uid}-panel-${index}`}
            tabIndex={index === selected ? 0 : -1}
            className={`spec-categories__tab${index === selected ? " is-active" : ""}`}
            onClick={() => setSelected(index)}
          >
            {group.name}
            <Icon name="chevronRight" size={16} className="spec-categories__chevron" />
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${uid}-panel-${selected}`}
        aria-labelledby={`${uid}-tab-${selected}`}
        className="spec-categories__panel"
      >
        <ul className="spec-categories__rows">
          {active.rows.map((row) =>
            isYes(row) ? (
              <li key={row.label} className="spec-categories__row spec-categories__row--check">
                <Icon name="check" size={16} />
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
      </div>
    </div>
  );
}
