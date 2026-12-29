"use client";

import { useEffect, useState } from "react";
import { CITIES, CITY_KEY } from "@/lib/cities";

export function CitySelect({ className = "" }) {
  const [city, setCity] = useState("");

  useEffect(() => {
    setCity(localStorage.getItem(CITY_KEY) || "");
    function onChange(event) {
      setCity(event.detail || localStorage.getItem(CITY_KEY) || "");
    }
    window.addEventListener("fwy-city", onChange);
    return () => window.removeEventListener("fwy-city", onChange);
  }, []);

  function choose(value) {
    setCity(value);
    if (value) localStorage.setItem(CITY_KEY, value);
    else localStorage.removeItem(CITY_KEY);
    window.dispatchEvent(new CustomEvent("fwy-city", { detail: value }));
  }

  return (
    <label className={`city-select ${className}`}>
      <span className="visually-hidden">City</span>
      <select value={city} onChange={(event) => choose(event.target.value)} aria-label="Select city">
        <option value="">Select city</option>
        {CITIES.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}
