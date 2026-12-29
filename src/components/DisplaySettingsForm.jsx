"use client";

import { useMemo, useState } from "react";

const SORTS = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest first" },
  { value: "name_asc", label: "Name A to Z" },
];

export function DisplaySettingsForm({ settings, cars }) {
  const [sort, setSort] = useState(settings.sort || "price_asc");
  const [picked, setPicked] = useState(settings.featured || []);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return cars.filter((car) => car.title.toLowerCase().includes(q) && !picked.includes(car.slug)).slice(0, 8);
  }, [cars, query, picked]);

  function add(slug) {
    setPicked((current) => (current.includes(slug) ? current : [...current, slug].slice(0, 12)));
    setQuery("");
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/display", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort, featured: picked }),
      });
      const payload = await response.json();
      setMessage(response.ok ? "Saved. Homepage and car listing will use this." : payload.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-panel display-settings" onSubmit={onSubmit}>
      <label className="field">
        <span className="field__label">Default sort</span>
        <select className="field__control" value={sort} onChange={(event) => setSort(event.target.value)}>
          {SORTS.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      </label>

      <div className="field">
        <span className="field__label">Recommended cars</span>
        <input className="field__control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a car to pin on the homepage" />
        {matches.length ? (
          <ul className="display-settings__matches">
            {matches.map((car) => (
              <li key={car.slug}><button type="button" onClick={() => add(car.slug)}>{car.title}</button></li>
            ))}
          </ul>
        ) : null}
        <ol className="display-settings__picked">
          {picked.map((slug) => {
            const car = cars.find((item) => item.slug === slug);
            return (
              <li key={slug}>
                <span>{car?.title || slug}</span>
                <button type="button" onClick={() => setPicked((current) => current.filter((item) => item !== slug))}>Remove</button>
              </li>
            );
          })}
        </ol>
      </div>

      {message ? <p className="section-header__text">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save display settings"}</button>
    </form>
  );
}
