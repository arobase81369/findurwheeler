"use client";

import { useMemo, useState } from "react";

const SORTS = [
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "newest", label: "Newest first" },
  { value: "name_asc", label: "Name A to Z" },
];

function CarPicker({ label, help, picked, setPicked, cars, max }) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return cars.filter((car) => car.title.toLowerCase().includes(q) && !picked.includes(car.slug)).slice(0, 8);
  }, [cars, query, picked]);

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <p className="section-header__text">{help}</p>
      <input className="field__control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a car name" />
      {matches.length ? (
        <ul className="display-settings__matches">
          {matches.map((car) => (
            <li key={car.slug}>
              <button type="button" onClick={() => { setPicked((current) => current.includes(car.slug) ? current : [...current, car.slug].slice(0, max)); setQuery(""); }}>
                {car.title}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <ol className="display-settings__picked">
        {picked.map((slug) => (
          <li key={slug}>
            <span>{cars.find((item) => item.slug === slug)?.title || slug}</span>
            <button type="button" onClick={() => setPicked((current) => current.filter((item) => item !== slug))}>Remove</button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function DisplaySettingsForm({ settings, cars }) {
  const [sort, setSort] = useState(settings.sort || "price_asc");
  const [picked, setPicked] = useState(settings.featured || []);
  const [hero, setHero] = useState(settings.hero || []);
  const [banners, setBanners] = useState(settings.banners?.length ? settings.banners : [{ id: "1", title: "", text: "", href: "", image: "", active: true }]);
  const [seo, setSeo] = useState(settings.seo || { title: "", description: "", keywords: "" });
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function updateBanner(index, key, value) {
    setBanners((current) => current.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/display", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sort, featured: picked, hero, banners, seo }),
      });
      const payload = await response.json();
      setMessage(response.ok ? "Saved. Homepage, banners and search title will use this." : payload.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-panel display-settings" onSubmit={onSubmit}>
      <label className="field">
        <span className="field__label">Default sort</span>
        <select className="field__control" value={sort} onChange={(event) => setSort(event.target.value)}>
          {SORTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <CarPicker label="Hero spotlight" help="These cars slide in the homepage hero. Leave empty to use the recommended list." picked={hero} setPicked={setHero} cars={cars} max={8} />
      <CarPicker label="Recommended cars" help="Pinned under the hero. Leave empty to hide that row." picked={picked} setPicked={setPicked} cars={cars} max={12} />

      <div className="field">
        <span className="field__label">Advertiser banners</span>
        <p className="section-header__text">Shown between homepage sections. Use an image URL and a link.</p>
        {banners.map((banner, index) => (
          <div key={banner.id || index} className="banner-editor">
            <input className="field__control" placeholder="Title" value={banner.title} onChange={(event) => updateBanner(index, "title", event.target.value)} />
            <input className="field__control" placeholder="Short line" value={banner.text} onChange={(event) => updateBanner(index, "text", event.target.value)} />
            <input className="field__control" placeholder="Link, for example /cars or https://…" value={banner.href} onChange={(event) => updateBanner(index, "href", event.target.value)} />
            <input className="field__control" placeholder="Image URL" value={banner.image} onChange={(event) => updateBanner(index, "image", event.target.value)} />
            <label className="banner-editor__check"><input type="checkbox" checked={banner.active !== false} onChange={(event) => updateBanner(index, "active", event.target.checked)} /> Show on homepage</label>
            <button type="button" className="text-link" onClick={() => setBanners((current) => current.filter((_, i) => i !== index))}>Remove banner</button>
          </div>
        ))}
        {banners.length < 6 ? (
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setBanners((current) => [...current, { id: String(Date.now()), title: "", text: "", href: "", image: "", active: true }])}>Add banner</button>
        ) : null}
      </div>

      <div className="field">
        <span className="field__label">Homepage SEO</span>
        <input className="field__control" placeholder="Title" value={seo.title} onChange={(event) => setSeo({ ...seo, title: event.target.value })} />
        <textarea className="field__control" rows={3} placeholder="Description" value={seo.description} onChange={(event) => setSeo({ ...seo, description: event.target.value })} />
        <input className="field__control" placeholder="Keywords, comma separated" value={seo.keywords} onChange={(event) => setSeo({ ...seo, keywords: event.target.value })} />
      </div>

      {message ? <p className="section-header__text">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save display settings"}</button>
    </form>
  );
}
