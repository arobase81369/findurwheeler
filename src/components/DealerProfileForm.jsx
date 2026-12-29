"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DealerProfileForm({ dealer }) {
  const router = useRouter();
  const [form, setForm] = useState({
    dealer_name: dealer.name || "",
    contact_person: dealer.contact_person || "",
    phone: dealer.phone || "",
    city: dealer.city || "",
    state: dealer.state || "",
    address: dealer.address || "",
    pincode: dealer.pincode || "",
    brands: dealer.brands || "",
    website_url: dealer.website_url || "",
  });
  const [message, setMessage] = useState("");

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    const response = await fetch("/api/dealer/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await response.json();
    setMessage(response.ok ? "Profile saved." : payload.message || "Could not save.");
    if (response.ok) router.refresh();
  }

  return (
    <form className="seller-form" onSubmit={onSubmit}>
      <label className="field"><span className="field__label">Dealership name</span><input className="field__control" value={form.dealer_name} onChange={(event) => set("dealer_name", event.target.value)} /></label>
      <label className="field"><span className="field__label">Contact person</span><input className="field__control" value={form.contact_person} onChange={(event) => set("contact_person", event.target.value)} /></label>
      <label className="field"><span className="field__label">Phone</span><input className="field__control" value={form.phone} onChange={(event) => set("phone", event.target.value)} /></label>
      <label className="field"><span className="field__label">City</span><input className="field__control" value={form.city} onChange={(event) => set("city", event.target.value)} /></label>
      <label className="field"><span className="field__label">State</span><input className="field__control" value={form.state} onChange={(event) => set("state", event.target.value)} /></label>
      <label className="field"><span className="field__label">Address</span><input className="field__control" value={form.address} onChange={(event) => set("address", event.target.value)} /></label>
      <label className="field"><span className="field__label">PIN code</span><input className="field__control" value={form.pincode} onChange={(event) => set("pincode", event.target.value)} /></label>
      <label className="field"><span className="field__label">Brands (comma separated)</span><input className="field__control" value={form.brands} onChange={(event) => set("brands", event.target.value)} placeholder="Maruti Suzuki, Tata" /></label>
      <label className="field"><span className="field__label">Website</span><input className="field__control" value={form.website_url} onChange={(event) => set("website_url", event.target.value)} /></label>
      {message ? <p className="section-header__text">{message}</p> : null}
      <button className="btn btn--primary" type="submit">Save profile</button>
    </form>
  );
}
