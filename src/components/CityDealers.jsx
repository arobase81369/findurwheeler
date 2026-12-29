"use client";

import { useEffect, useMemo, useState } from "react";
import { readCity } from "@/lib/cities";
import { Icon } from "./Icon";

export function CityDealers({ dealers, brandName }) {
  const [city, setCity] = useState("");

  useEffect(() => {
    setCity(readCity());
    function onCity(event) {
      setCity(event.detail || "");
    }
    window.addEventListener("fwy-city", onCity);
    return () => window.removeEventListener("fwy-city", onCity);
  }, []);

  const matched = useMemo(() => {
    if (!city) return dealers;
    return dealers.filter((dealer) => (dealer.city || "").toLowerCase() === city.toLowerCase());
  }, [dealers, city]);

  const shown = matched.length ? matched : dealers;
  const missing = Boolean(city) && matched.length === 0 && dealers.length > 0;

  return (
    <>
      <p className="section-header__text">
        {city
          ? missing
            ? `Dealers for ${city} are not updated yet. Showing available ${brandName || ""} dealers.`.replace("  ", " ")
            : `Showing ${brandName || "brand"} dealers in ${city}.`
          : "Choose a city in the header to see dealers near you."}
      </p>
      {shown.length ? (
        <ul className="detail-dealers">
          {shown.map((dealer) => (
            <li key={dealer.id} className="detail-dealer">
              <span className="detail-dealer__icon" aria-hidden="true"><Icon name="building" size={18} /></span>
              <div>
                <p className="detail-dealer__name">{dealer.name}</p>
                <p className="detail-dealer__meta">
                  <Icon name="pin" size={14} />
                  {[dealer.city, dealer.state].filter(Boolean).join(", ") || "Location not listed"}
                </p>
                {dealer.phone ? (
                  <a className="detail-dealer__meta" href={`tel:${dealer.phone}`}>
                    <Icon name="phone" size={14} />
                    {dealer.phone}
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="section-header__text">No dealers have been added yet.</p>
      )}
    </>
  );
}
