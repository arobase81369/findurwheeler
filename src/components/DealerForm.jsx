"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DealerForm({ brands = [] }) {
  const router = useRouter();
  const [form, setForm] = useState({ dealer_name: "", city: "", state: "", phone: "", email: "", pincode: "", brand: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/dealers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          brands: form.brand ? [form.brand] : [],
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not create dealer.");
        return;
      }
      setForm({ dealer_name: "", city: "", state: "", phone: "", email: "", pincode: "", brand: "" });
      setMessage("Dealer created.");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="lead-form admin-dealer-form" onSubmit={onSubmit}>
      <h2 className="section-header__title">Add dealer</h2>
      <div className="lead-form__grid">
        <label className="field"><span className="field__label">Name</span><input className="field__control" required value={form.dealer_name} onChange={(e) => set("dealer_name", e.target.value)} /></label>
        <label className="field"><span className="field__label">Phone</span><input className="field__control" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
        <label className="field"><span className="field__label">City</span><input className="field__control" value={form.city} onChange={(e) => set("city", e.target.value)} /></label>
        <label className="field"><span className="field__label">State</span><input className="field__control" value={form.state} onChange={(e) => set("state", e.target.value)} /></label>
        <label className="field"><span className="field__label">PIN</span><input className="field__control" value={form.pincode} onChange={(e) => set("pincode", e.target.value)} /></label>
        <label className="field">
          <span className="field__label">Brand</span>
          <select className="field__control" value={form.brand} onChange={(e) => set("brand", e.target.value)}>
            <option value="">Select brand</option>
            {brands.map((brand) => (
              <option key={brand.slug || brand.name} value={brand.name}>{brand.name}</option>
            ))}
          </select>
        </label>
        <label className="field"><span className="field__label">Email</span><input className="field__control" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
      </div>
      {message ? <p className="lead-form__status">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? "Saving…" : "Create dealer"}</button>
    </form>
  );
}
