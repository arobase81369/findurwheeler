"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CitySelect } from "./CitySelect";

export function DealerAuthForm({ mode = "login", onSwitch, onDone }) {
  const router = useRouter();
  const [localMode, setLocalMode] = useState(mode);
  const register = (onSwitch ? mode : localMode) === "register";
  const [dealerName, setDealerName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [brand, setBrand] = useState("");
  const [brands, setBrands] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!register) return undefined;
    let active = true;
    fetch("/api/brands")
      .then((response) => response.json())
      .then((payload) => {
        if (active) setBrands(Array.isArray(payload.brands) ? payload.brands : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [register]);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(register ? "/api/dealer/register" : "/api/dealer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealer_name: dealerName,
          contact_person: contact,
          email,
          phone,
          password,
          city,
          state,
          brand,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not continue.");
        return;
      }
      window.dispatchEvent(new Event("fwy-session"));
      onDone?.();
      router.push("/dealer");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="seller-auth" onSubmit={onSubmit}>
      <p className="section-header__text">Dealership account. Password must be at least 6 characters.</p>
      {register ? (
        <>
          <label className="field"><span className="field__label">Dealership name</span><input className="field__control" value={dealerName} onChange={(event) => setDealerName(event.target.value)} required /></label>
          <label className="field">
            <span className="field__label">Brand</span>
            <select className="field__control" value={brand} onChange={(event) => setBrand(event.target.value)} required>
              <option value="">Select a brand</option>
              {brands.map((item) => (
                <option key={item.slug || item.name} value={item.name}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className="field"><span className="field__label">Contact person</span><input className="field__control" value={contact} onChange={(event) => setContact(event.target.value)} /></label>
          <label className="field"><span className="field__label">Phone</span><input className="field__control" value={phone} onChange={(event) => setPhone(event.target.value)} required /></label>
          <div className="field"><span className="field__label">City</span><CitySelect value={city} onChange={setCity} allowEmpty={false} placeholder="Search city" /></div>
          <label className="field"><span className="field__label">State</span><input className="field__control" value={state} onChange={(event) => setState(event.target.value)} required /></label>
        </>
      ) : null}
      <label className="field"><span className="field__label">Email</span><input className="field__control" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
      <label className="field"><span className="field__label">Password</span><input className="field__control" type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
      {message ? <p className="lead-form__status is-error">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? "Please wait…" : register ? "Create account" : "Login"}</button>
      <p className="section-header__text">
        <button type="button" className="text-link" onClick={() => {
          const next = register ? "login" : "register";
          if (onSwitch) onSwitch(next);
          else setLocalMode(next);
        }}>
          {register ? "Already registered? Login" : "New dealership? Register"}
        </button>
      </p>
    </form>
  );
}
