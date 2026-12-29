"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CitySelect } from "./CitySelect";

export function SellerAuthForm({ mode = "login", onSwitch, onDone }) {
  const router = useRouter();
  const register = mode === "register";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(register ? "/api/seller/register" : "/api/seller/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, pin, city }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not continue.");
        return;
      }
      onDone?.();
      router.push("/sell");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function switchMode(event) {
    event.preventDefault();
    if (onSwitch) onSwitch(register ? "login" : "register");
  }

  return (
    <form className="seller-auth" onSubmit={onSubmit}>
      <p className="section-header__text">Phone number and a 4-digit PIN. No email required.</p>
      {register ? (
        <label className="field">
          <span className="field__label">Your name</span>
          <input className="field__control" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
      ) : null}
      <label className="field">
        <span className="field__label">Mobile number</span>
        <input className="field__control" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" value={phone} onChange={(event) => setPhone(event.target.value)} required />
      </label>
      <label className="field">
        <span className="field__label">{register ? "Create a 4-digit PIN" : "4-digit PIN"}</span>
        <input className="field__control" inputMode="numeric" autoComplete={register ? "new-password" : "current-password"} maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} required />
      </label>
      {register ? (
        <div className="field">
          <span className="field__label">City</span>
          <CitySelect value={city} onChange={setCity} allowEmpty={false} placeholder="Search and select city" />
        </div>
      ) : null}
      {message ? <p className="lead-form__status is-error">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={loading}>
        {loading ? "Please wait…" : register ? "Create account" : "Login"}
      </button>
      <p className="section-header__text">
        {register ? (
          onSwitch ? <button type="button" className="text-link" onClick={switchMode}>Already registered? Login</button> : <Link href="/sell/login">Already registered? Login</Link>
        ) : (
          onSwitch ? <button type="button" className="text-link" onClick={switchMode}>New here? Register to sell</button> : <Link href="/sell/register">New here? Register to sell</Link>
        )}
      </p>
    </form>
  );
}
