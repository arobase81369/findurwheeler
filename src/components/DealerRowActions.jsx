"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DealerRowActions({ dealer, brands = [] }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    dealer_name: dealer.name || "",
    city: dealer.city || "",
    state: dealer.state || "",
    phone: dealer.phone || "",
    pincode: dealer.pincode || "",
    latitude: dealer.latitude ?? "",
    longitude: dealer.longitude ?? "",
    brand: dealer.brands?.[0] || "",
  });
  const [busy, setBusy] = useState(false);

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    setBusy(true);
    try {
      const body = {
        dealer_name: form.dealer_name,
        city: form.city,
        state: form.state,
        phone: form.phone,
        pincode: form.pincode,
        brands: form.brand ? [form.brand] : [],
      };
      if (form.latitude !== "") body.latitude = Number(form.latitude);
      if (form.longitude !== "") body.longitude = Number(form.longitude);
      const response = await fetch(`/api/admin/dealers/${dealer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        setEditing(false);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${dealer.name}?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/dealers/${dealer.id}`, { method: "DELETE" });
      if (response.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (!editing) {
    return (
      <div className="dealer-card__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditing(true)} disabled={busy}>
          Edit
        </button>
        <button type="button" className="btn btn--secondary btn--sm" onClick={remove} disabled={busy}>
          Delete
        </button>
      </div>
    );
  }

  return (
    <div className="admin-follow">
      <input className="field__control" value={form.dealer_name} onChange={(e) => set("dealer_name", e.target.value)} aria-label="Name" />
      <input className="field__control" value={form.city} onChange={(e) => set("city", e.target.value)} aria-label="City" placeholder="City" />
      <input className="field__control" value={form.state} onChange={(e) => set("state", e.target.value)} aria-label="State" placeholder="State" />
      <input className="field__control" value={form.phone} onChange={(e) => set("phone", e.target.value)} aria-label="Phone" placeholder="Phone" />
      <input className="field__control" value={form.pincode} onChange={(e) => set("pincode", e.target.value)} aria-label="PIN" placeholder="PIN" />
      <select className="field__control" value={form.brand} onChange={(e) => set("brand", e.target.value)} aria-label="Brand">
        <option value="">Select brand</option>
        {brands.map((brand) => (
          <option key={brand.slug || brand.name} value={brand.name}>{brand.name}</option>
        ))}
      </select>
      <input className="field__control" value={form.latitude} onChange={(e) => set("latitude", e.target.value)} aria-label="Latitude" placeholder="Latitude" />
      <input className="field__control" value={form.longitude} onChange={(e) => set("longitude", e.target.value)} aria-label="Longitude" placeholder="Longitude" />
      <button type="button" className="btn btn--primary btn--sm" onClick={save} disabled={busy}>Save</button>
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditing(false)} disabled={busy}>Cancel</button>
    </div>
  );
}
