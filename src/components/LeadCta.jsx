"use client";

import { useCallback, useState } from "react";
import { LeadModal } from "./LeadModal";

/**
 * Car-detail lead CTAs — floating bar with brand-coloured buttons.
 * Opens the enquiry form in a centered modal.
 */
export function LeadCta({ carSlug: _carSlug, carTitle, carId, brand, priceLabel }) {
  const [active, setActive] = useState(null);
  const close = useCallback(() => setActive(null), []);

  const options = [
    { type: "best_price", label: "Get best price", variant: "primary" },
    { type: "callback", label: "Request callback", variant: "navy" },
    { type: "test_drive", label: "Book test drive", variant: "outline" },
  ];

  return (
    <>
      {/* In-page anchor section (for subnav / SEO context) */}
      <section className="lead-cta detail-section" aria-labelledby="lead-cta-title">
        <h2 id="lead-cta-title" className="section-header__title">
          Interested in this car?
        </h2>
        <p className="section-header__text">
          Share your details and our team will help with pricing, a callback, or a test drive.
        </p>
        <div className="lead-cta__buttons lead-cta__buttons--inline" role="group" aria-label="Enquiry options">
          {options.map((opt) => (
            <button
              key={opt.type}
              type="button"
              className={`lead-btn lead-btn--${opt.variant}`}
              onClick={() => setActive(opt.type)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Floating action bar — always visible while on the car page */}
      <div className="lead-fab" role="group" aria-label="Quick enquiry">
        {priceLabel ? <span className="lead-fab__price">{priceLabel}</span> : null}
        {options.map((opt) => (
          <button
            key={opt.type}
            type="button"
            className={`lead-btn lead-btn--${opt.variant}`}
            onClick={() => setActive(opt.type)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <LeadModal
        open={Boolean(active)}
        onClose={close}
        type={active || "contact"}
        source="car_detail"
        carId={carId}
        carTitle={carTitle}
        brand={brand}
      />
    </>
  );
}
