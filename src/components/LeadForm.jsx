"use client";

import { useId, useState } from "react";
import { LEAD_TYPE_LABELS } from "@/lib/leads";

const IDLE = { status: "idle", message: "" };

/**
 * Shared lead / enquiry form — posts to /api/leads which proxies
 * WordPress POST /wp-json/fwy/v1/leads/generate.
 *
 * @param {{
 *   type?: "contact" | "best_price" | "callback" | "test_drive" | "dealer",
 *   source?: string,
 *   carId?: string | number,
 *   carTitle?: string,
 *   brand?: string,
 *   variantId?: string | number,
 *   variantName?: string,
 *   dealerId?: string | number,
 *   title?: string,
 *   submitLabel?: string,
 *   showCity?: boolean,
 *   showState?: boolean,
 *   showAlternatePhone?: boolean,
 *   showPreferredDate?: boolean,
 *   compact?: boolean,
 * }} props
 */
export function LeadForm({
  type = "contact",
  source = "website",
  carId,
  carTitle,
  brand,
  variantId,
  variantName,
  dealerId,
  title,
  submitLabel,
  showCity = false,
  showState = false,
  showAlternatePhone = false,
  showPreferredDate = false,
  compact = false,
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [message, setMessage] = useState("");
  const [city, setCity] = useState("");
  const [state, setStateField] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [formState, setFormState] = useState(IDLE);
  const loading = formState.status === "loading";

  const heading = title ?? LEAD_TYPE_LABELS[type] ?? "Send an enquiry";
  const buttonText =
    submitLabel ??
    (type === "callback"
      ? "Request callback"
      : type === "test_drive"
        ? "Request test drive"
        : type === "best_price"
          ? "Get best price"
          : "Send message");

  function resetStatus() {
    if (formState.status !== "idle") setFormState(IDLE);
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setFormState({ status: "loading", message: "" });

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lead_type: type,
          customer_name: name,
          email,
          phone,
          alternate_phone: showAlternatePhone ? alternatePhone : undefined,
          message: [message, showPreferredDate && preferredDate ? `Preferred date: ${preferredDate}` : ""]
            .filter(Boolean)
            .join("\n"),
          city: showCity ? city : undefined,
          state: showState ? state : undefined,
          car_id: carId,
          car_name: carTitle,
          brand_name: brand,
          variant_id: variantId,
          variant_name: variantName,
          dealer_id: dealerId,
          source,
          status: "new",
          website: honeypot,
        }),
      });
      const json = await response.json().catch(() => ({}));

      if (response.ok && json.ok) {
        setName("");
        setEmail("");
        setPhone("");
        setAlternatePhone("");
        setMessage("");
        setCity("");
        setStateField("");
        setPreferredDate("");
        setFormState({
          status: "success",
          message: json.message || "Thank you. We have received your enquiry and will get back to you soon.",
        });
      } else {
        setFormState({
          status: "error",
          message: json.message || "Something went wrong. Please try again.",
        });
      }
    } catch {
      setFormState({ status: "error", message: "Something went wrong. Please try again." });
    }
  }

  return (
    <div className={`lead-form${compact ? " lead-form--compact" : ""}`}>
      {title === "" ? null : <h2 className="lead-form__title">{heading}</h2>}
      {carTitle ? (
        <p className="lead-form__context">
          About: <strong>{carTitle}</strong>
          {brand ? ` · ${brand}` : ""}
        </p>
      ) : null}

      <form className="lead-form__form" onSubmit={onSubmit} noValidate>
        <div className="lead-form__grid">
          <div className="field">
            <label className="field__label" htmlFor={`${id}-name`}>
              Name
            </label>
            <input
              id={`${id}-name`}
              className="field__control"
              name="customer_name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                resetStatus();
              }}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor={`${id}-email`}>
              Email
            </label>
            <input
              id={`${id}-email`}
              className="field__control"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                resetStatus();
              }}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor={`${id}-phone`}>
              Phone
            </label>
            <input
              id={`${id}-phone`}
              className="field__control"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                resetStatus();
              }}
              disabled={loading}
            />
          </div>

          {showAlternatePhone ? (
            <div className="field">
              <label className="field__label" htmlFor={`${id}-alt`}>
                Alternate phone (optional)
              </label>
              <input
                id={`${id}-alt`}
                className="field__control"
                name="alternate_phone"
                type="tel"
                autoComplete="tel"
                value={alternatePhone}
                onChange={(e) => {
                  setAlternatePhone(e.target.value);
                  resetStatus();
                }}
                disabled={loading}
              />
            </div>
          ) : null}

          {showCity ? (
            <div className="field">
              <label className="field__label" htmlFor={`${id}-city`}>
                City
              </label>
              <input
                id={`${id}-city`}
                className="field__control"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  resetStatus();
                }}
                disabled={loading}
              />
            </div>
          ) : null}

          {showState ? (
            <div className="field">
              <label className="field__label" htmlFor={`${id}-state`}>
                State
              </label>
              <input
                id={`${id}-state`}
                className="field__control"
                name="state"
                type="text"
                autoComplete="address-level1"
                value={state}
                onChange={(e) => {
                  setStateField(e.target.value);
                  resetStatus();
                }}
                disabled={loading}
              />
            </div>
          ) : null}

          {showPreferredDate ? (
            <div className="field">
              <label className="field__label" htmlFor={`${id}-date`}>
                Preferred date
              </label>
              <input
                id={`${id}-date`}
                className="field__control"
                name="preferred_date"
                type="date"
                value={preferredDate}
                onChange={(e) => {
                  setPreferredDate(e.target.value);
                  resetStatus();
                }}
                disabled={loading}
              />
            </div>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor={`${id}-message`}>
            Message (optional)
          </label>
          <textarea
            id={`${id}-message`}
            className="field__control field__control--textarea"
            name="message"
            rows={compact ? 3 : 4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              resetStatus();
            }}
            disabled={loading}
            placeholder={
              type === "best_price"
                ? "Any variant or city preference?"
                : type === "test_drive"
                  ? "Preferred location or time of day?"
                  : ""
            }
          />
        </div>

        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="lead-form__trap"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />

        <div className="lead-form__actions">
          <button type="submit" className="btn btn--primary" disabled={loading}>
            {loading ? "Sending…" : buttonText}
          </button>
          <p
            id={`${id}-status`}
            role="status"
            className={`lead-form__status${formState.status === "error" ? " is-error" : ""}${formState.status === "success" ? " is-success" : ""}`}
          >
            {formState.message}
          </p>
        </div>
      </form>
    </div>
  );
}
