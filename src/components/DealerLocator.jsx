"use client";

import { useEffect, useMemo, useState } from "react";
import { CITY_KEY } from "@/lib/cities";
import { LeadModal } from "./LeadModal";

function mapsUrl(dealer) {
  const q = [dealer.address, dealer.city, dealer.state, dealer.pincode, "India"]
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || dealer.name)}`;
}

export function DealerLocator({ dealers }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [active, setActive] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    function apply(value) {
      const next = value || "";
      setCity(next);
      const has = next && dealers.some((dealer) => (dealer.city || "").toLowerCase() === next.toLowerCase());
      setNotice(next && !has ? `Dealers for ${next} are not updated yet. Showing available dealers.` : "");
    }
    apply(localStorage.getItem(CITY_KEY) || "");
    function onCity(event) {
      apply(event.detail || "");
    }
    window.addEventListener("fwy-city", onCity);
    return () => window.removeEventListener("fwy-city", onCity);
  }, [dealers]);

  const cities = useMemo(
    () => [...new Set(dealers.map((d) => d.city).filter(Boolean))].sort(),
    [dealers],
  );
  const states = useMemo(
    () => [...new Set(dealers.map((d) => d.state).filter(Boolean))].sort(),
    [dealers],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const chosen = city.trim().toLowerCase();
    const cityHasDealers = chosen && dealers.some((dealer) => (dealer.city || "").toLowerCase() === chosen);
    return dealers.filter((d) => {
      if (cityHasDealers && (d.city || "").toLowerCase() !== chosen) return false;
      if (state && d.state !== state) return false;
      if (!q) return true;
      const hay = [d.name, d.city, d.state, d.pincode, d.address, ...(d.brands || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [dealers, query, city, state]);

  return (
    <>
      <div className="dealer-filters">
        <label className="field">
          <span className="field__label">Search</span>
          <input
            className="field__control"
            type="search"
            placeholder="Dealer, city, PIN, or brand"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">State</span>
          <select className="field__control" value={state} onChange={(e) => { setState(e.target.value); setCity(""); }}>
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">City</span>
          <select className="field__control" value={city} onChange={(e) => {
            const value = e.target.value;
            if (value) localStorage.setItem(CITY_KEY, value);
            else localStorage.removeItem(CITY_KEY);
            window.dispatchEvent(new CustomEvent("fwy-city", { detail: value }));
          }}>
            <option value="">All cities</option>
            {cities
              .filter((c) => !state || dealers.some((d) => d.city === c && d.state === state))
              .map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
          </select>
        </label>
      </div>

      <p className="result-count">{filtered.length} dealer{filtered.length === 1 ? "" : "s"}</p>
      {notice ? <p className="dealer-notice">{notice}</p> : null}

      {filtered.length === 0 ? (
        <p className="section-header__text">No dealers match those filters.</p>
      ) : (
        <ul className="dealer-grid">
          {filtered.map((dealer) => (
            <li key={dealer.id}>
              <article className="dealer-card">
                <h2 className="dealer-card__name">{dealer.name}</h2>
                {dealer.dealerType ? (
                  <span className="badge badge--accent">{dealer.dealerType}</span>
                ) : null}
                <p className="dealer-card__meta">
                  {[dealer.city, dealer.state, dealer.pincode].filter(Boolean).join(", ") || "Location not listed"}
                </p>
                {dealer.address ? <p className="dealer-card__meta">{dealer.address}</p> : null}
                {dealer.brands?.length ? (
                  <p className="dealer-card__brands">{dealer.brands.join(", ")}</p>
                ) : null}
                {dealer.phone ? (
                  <a className="text-link" href={`tel:${dealer.phone}`}>{dealer.phone}</a>
                ) : null}
                <div className="dealer-card__actions">
                  <a className="btn btn--secondary btn--sm" href={mapsUrl(dealer)} target="_blank" rel="noreferrer">
                    View on map
                  </a>
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => setActive(dealer)}>
                    Enquire
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      {active ? (
        <LeadModal
          open
          onClose={() => setActive(null)}
          type="dealer"
          carTitle={active.name}
          brand={active.brands?.[0] || ""}
          dealerId={active.id}
        />
      ) : null}
    </>
  );
}
