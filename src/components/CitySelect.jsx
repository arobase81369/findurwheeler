"use client";

import { useEffect, useState } from "react";
import { CITIES, readCity, writeCity } from "@/lib/cities";

export function CitySelect({ className = "" }) {
  const [city, setCity] = useState("");

  useEffect(() => {
    setCity(readCity());
    function onChange(event) {
      setCity(event.detail || "");
    }
    window.addEventListener("fwy-city", onChange);
    return () => window.removeEventListener("fwy-city", onChange);
  }, []);

  function choose(value) {
    setCity(value);
    writeCity(value);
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
