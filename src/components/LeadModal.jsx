"use client";

import { useEffect, useId, useRef } from "react";
import { LeadForm } from "./LeadForm";
import { LEAD_TYPE_LABELS } from "@/lib/leads";
import "./lead-modal.css";

/**
 * Popup modal for lead forms.
 * CSS is imported here so the overlay works even if globals.css was not updated.
 */
export function LeadModal({
  open,
  onClose,
  type = "contact",
  source = "website",
  carId,
  carTitle,
  brand,
  variantId,
  variantName,
  dealerId,
  title,
}) {
  const titleId = useId();
  const closeRef = useRef(null);
  const heading = title ?? LEAD_TYPE_LABELS[type] ?? "Send an enquiry";

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => closeRef.current?.focus(), 0);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="lead-modal" role="presentation">
      <button
        type="button"
        className="lead-modal__backdrop"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        className="lead-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="lead-modal__header">
          <h2 id={titleId} className="lead-modal__title">
            {heading}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="lead-modal__close"
            aria-label="Close"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="lead-modal__body">
          <LeadForm
            type={type}
            source={source}
            carId={carId}
            carTitle={carTitle}
            brand={brand}
            variantId={variantId}
            variantName={variantName}
            dealerId={dealerId}
            showCity
            showState={type === "test_drive" || type === "dealer"}
            showAlternatePhone={type === "test_drive"}
            showPreferredDate={type === "test_drive"}
            compact
            title=""
          />
        </div>
      </div>
    </div>
  );
}
