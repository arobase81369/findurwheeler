"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CitySelect } from "./CitySelect";

export function SellerAuthForm({ mode = "login", onSwitch, onDone }) {
  const router = useRouter();
  const register = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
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
        body: JSON.stringify({ name, email, phone, password, city }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not continue.");
        return;
      }
      window.dispatchEvent(new Event("fwy-session"));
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
      <p className="section-header__text">Use the seller account on FindUrWheeler. Password must be at least 6 characters.</p>
      {register ? (
        <label className="field">
          <span className="field__label">Your name</span>
          <input className="field__control" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
      ) : null}
      <label className="field">
        <span className="field__label">Email</span>
        <input className="field__control" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      {register ? (
        <label className="field">
          <span className="field__label">Mobile number</span>
          <input className="field__control" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        </label>
      ) : null}
      <label className="field">
        <span className="field__label">Password</span>
        <input className="field__control" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required />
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
