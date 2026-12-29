"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CITIES, readCity, writeCity } from "@/lib/cities";

export function CitySelect({ className = "", value, onChange, allowEmpty = true, placeholder = "Select city" }) {
  const controlled = typeof onChange === "function";
  const [city, setCity] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (controlled) {
      setCity(value || "");
      return undefined;
    }
    setCity(readCity());
    function onCity(event) {
      setCity(event.detail || "");
    }
    window.addEventListener("fwy-city", onCity);
    return () => window.removeEventListener("fwy-city", onCity);
  }, [controlled, value]);

  useEffect(() => {
    if (!open) return undefined;
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const matches = CITIES.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));

  function choose(name) {
    setCity(name);
    setQuery("");
    setOpen(false);
    if (controlled) onChange(name);
    else writeCity(name);
  }

  return (
    <div className={`city-pick ${className}`} ref={rootRef}>
      <button type="button" className="city-pick__button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((current) => !current)}>
        {city || placeholder}
      </button>
      {open ? (
        <div className="city-pick__panel">
          <input
            className="field__control"
            value={query}
            autoFocus
            placeholder="Search city"
            aria-label="Search city"
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul id={listId}>
            {allowEmpty ? (
              <li>
                <button type="button" onClick={() => choose("")}>All cities</button>
              </li>
            ) : null}
            {matches.map((name) => (
              <li key={name}>
                <button type="button" className={name === city ? "is-active" : ""} onClick={() => choose(name)}>{name}</button>
              </li>
            ))}
            {!matches.length ? <li className="city-pick__empty">No city found</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
