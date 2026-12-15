"use client";

import { useState } from "react";
import { SpecCategories } from "./SpecCategories";

/**
 * Standalone full specification and feature view: a variant dropdown, with the category
 * breakdown (SpecCategories) recalculated for whichever variant is selected. Separate from
 * the variants list, so the full spec sheet is shown once, not repeated under every row.
 * @param {{ variants: ReturnType<typeof import("@/lib/detail-model.js").toVariants> }} props
 */
export function VariantSpecsSection({ variants }) {
  const withSpecs = variants.filter((v) => v.groups.length > 0);
  const [selectedId, setSelectedId] = useState(withSpecs[0]?.id ?? "");

  if (withSpecs.length === 0) return null;

  const selected = withSpecs.find((v) => v.id === selectedId) ?? withSpecs[0];

  return (
    <div className="variant-specs-section">
      <label className="field variant-specs-section__picker">
        <span className="field__label">Variant</span>
        <select
          className="field__control field__control--pill"
          value={selected.id}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          {withSpecs.map((variant) => (
            <option key={variant.id} value={variant.id}>
              {variant.price ? `${variant.name} — ${variant.price}` : variant.name}
            </option>
          ))}
        </select>
      </label>

      <SpecCategories groups={selected.groups} />
    </div>
  );
}
