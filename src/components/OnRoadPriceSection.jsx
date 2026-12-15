"use client";

import { useMemo, useState } from "react";
import { OnRoadPrice } from "./OnRoadPrice";

/**
 * Standalone on-road price section for the car detail page: a variant dropdown, with the
 * estimate recalculated for whichever variant is selected. Separate from the variants list
 * and its expandable details, so it's visible without opening anything.
 * @param {{ variants: ReturnType<typeof import("@/lib/detail-model.js").toVariants> }} props
 */
export function OnRoadPriceSection({ variants }) {
  const priced = useMemo(() => variants.filter((v) => v.priceValue), [variants]);
  const [selectedId, setSelectedId] = useState(priced[0]?.id ?? "");

  if (priced.length === 0) return null;

  const selected = priced.find((v) => v.id === selectedId) ?? priced[0];

  return (
    <div className="onroad-section">
      <label className="field onroad-section__picker">
        <span className="field__label">Variant</span>
        <select
          className="field__control field__control--pill"
          value={selected.id}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          {priced.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.price ? `${variant.name} — ${variant.price}` : variant.name}
            </option>
          ))}
        </select>
      </label>

      <OnRoadPrice exShowroom={selected.priceValue} priceCity={selected.priceCity} />
    </div>
  );
}
