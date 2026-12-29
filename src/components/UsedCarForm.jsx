"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CitySelect } from "./CitySelect";
import { featureList } from "@/lib/used-cars";

const FUELS = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
const GEARS = ["Manual", "Automatic"];
const BODIES = ["Hatchback", "Sedan", "SUV", "MUV", "Coupe"];
const CONDITIONS = ["Excellent", "Good", "Fair", "Needs work"];
const STATUSES = [
  ["draft", "Draft"],
  ["active", "Active"],
  ["reserved", "Reserved"],
  ["sold", "Sold"],
  ["archived", "Archived"],
];

const empty = {
  title: "",
  price: "",
  year: "",
  mileage: "",
  fuel_type: "Petrol",
  transmission: "Manual",
  body_type: "Hatchback",
  color: "",
  condition: "Good",
  status: "active",
  description: "",
  features: "",
  city: "",
  state: "",
  location_text: "",
  owner_name: "",
  owner_email: "",
  owner_city: "",
  owner_state: "",
};

export function UsedCarForm({ car, seller }) {
  const router = useRouter();
  const [values, setValues] = useState(() =>
    car
      ? {
          ...empty,
          ...car,
          price: car.price ?? "",
          year: car.year ?? "",
          mileage: car.mileage ?? "",
          features: featureList(car.features).join("\n"),
        }
      : { ...empty, owner_name: seller?.name || "", city: seller?.city || "", owner_city: seller?.city || "" },
  );
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(car ? `/api/seller/cars/${car.id}` : "/api/seller/cars", {
        method: car ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not save.");
        return;
      }
      router.push(`/sell/cars/${payload.car?.id || car.id}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="seller-form" onSubmit={onSubmit}>
      <fieldset>
        <legend>Car</legend>
        <label className="field"><span className="field__label">Title</span><input className="field__control" value={values.title} onChange={(e) => set("title", e.target.value)} required placeholder="2019 Honda City VX" /></label>
        <div className="seller-form__grid">
          <label className="field"><span className="field__label">Price (₹)</span><input className="field__control" inputMode="numeric" value={values.price} onChange={(e) => set("price", e.target.value)} /></label>
          <label className="field"><span className="field__label">Year</span><input className="field__control" inputMode="numeric" value={values.year} onChange={(e) => set("year", e.target.value)} /></label>
          <label className="field"><span className="field__label">Km driven</span><input className="field__control" inputMode="numeric" value={values.mileage} onChange={(e) => set("mileage", e.target.value)} /></label>
          <label className="field"><span className="field__label">Colour</span><input className="field__control" value={values.color} onChange={(e) => set("color", e.target.value)} /></label>
        </div>
        <div className="seller-form__grid">
          <Select label="Fuel" value={values.fuel_type} options={FUELS} onChange={(value) => set("fuel_type", value)} />
          <Select label="Transmission" value={values.transmission} options={GEARS} onChange={(value) => set("transmission", value)} />
          <Select label="Body type" value={values.body_type} options={BODIES} onChange={(value) => set("body_type", value)} />
          <Select label="Condition" value={values.condition} options={CONDITIONS} onChange={(value) => set("condition", value)} />
        </div>
        <Select label="Listing status" value={values.status} options={STATUSES} onChange={(value) => set("status", value)} />
      </fieldset>

      <fieldset>
        <legend>Details and specification</legend>
        <label className="field"><span className="field__label">Description</span><textarea className="field__control" rows={4} value={values.description || ""} onChange={(e) => set("description", e.target.value)} /></label>
        <label className="field"><span className="field__label">Specification, one per line</span><textarea className="field__control" rows={5} placeholder={"Single owner\nInsurance valid till Dec 2026\nRegistration: MH01"} value={values.features || ""} onChange={(e) => set("features", e.target.value)} /></label>
      </fieldset>

      <fieldset>
        <legend>Location</legend>
        <div className="seller-form__grid">
          <div className="field"><span className="field__label">City</span><CitySelect value={values.city || ""} onChange={(value) => set("city", value)} allowEmpty={false} placeholder="Search city" /></div>
          <label className="field"><span className="field__label">State</span><input className="field__control" value={values.state || ""} onChange={(e) => set("state", e.target.value)} /></label>
        </div>
        <label className="field"><span className="field__label">Area / landmark</span><input className="field__control" value={values.location_text || ""} onChange={(e) => set("location_text", e.target.value)} /></label>
      </fieldset>

      <fieldset>
        <legend>Owner</legend>
        <div className="seller-form__grid">
          <label className="field"><span className="field__label">Owner name</span><input className="field__control" value={values.owner_name || ""} onChange={(e) => set("owner_name", e.target.value)} /></label>
          <label className="field"><span className="field__label">Phone</span><input className="field__control" value={seller?.phone || ""} disabled /></label>
          <label className="field"><span className="field__label">Email (optional)</span><input className="field__control" type="email" value={values.owner_email || ""} onChange={(e) => set("owner_email", e.target.value)} /></label>
          <div className="field"><span className="field__label">Owner city</span><CitySelect value={values.owner_city || ""} onChange={(value) => set("owner_city", value)} allowEmpty={false} placeholder="Search city" /></div>
        </div>
      </fieldset>

      {message ? <p className="lead-form__status is-error">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? "Saving…" : car ? "Update listing" : "Save listing"}</button>
    </form>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <select className="field__control" value={value || ""} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => {
          const [id, text] = Array.isArray(option) ? option : [option, option];
          return <option key={id} value={id}>{text}</option>;
        })}
      </select>
    </label>
  );
}

export function UsedCarPhotos({ car }) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append("image", file);
    if (!car.images?.length) body.append("is_primary", "1");
    const response = await fetch(`/api/seller/cars/${car.id}/images`, { method: "POST", body });
    const payload = await response.json();
    setMessage(response.ok ? "Photo added." : payload.message || "Upload failed.");
    if (response.ok) router.refresh();
    event.target.value = "";
  }

  async function remove(imageId) {
    const response = await fetch(`/api/seller/cars/${car.id}/images/${imageId}`, { method: "DELETE" });
    const payload = await response.json();
    setMessage(response.ok ? "Photo removed." : payload.message || "Could not remove photo.");
    if (response.ok) router.refresh();
  }

  return (
    <section className="seller-photos">
      <h2>Photos</h2>
      <ul>
        {(car.images || []).map((image) => (
          <li key={image.id}>
            <img src={image.image_url} alt={image.alt_text || car.title} />
            <button type="button" onClick={() => remove(image.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <label className="btn btn--secondary btn--sm">
        Add photo
        <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} />
      </label>
      {message ? <p className="section-header__text">{message}</p> : null}
    </section>
  );
}
