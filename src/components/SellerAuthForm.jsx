"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function SellerAuthForm({ mode = "login" }) {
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
      router.push("/sell");
      router.refresh();
    } finally {
      setLoading(false);
    }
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
        <label className="field">
          <span className="field__label">City</span>
          <input className="field__control" value={city} onChange={(event) => setCity(event.target.value)} />
        </label>
      ) : null}
      {message ? <p className="lead-form__status is-error">{message}</p> : null}
      <button className="btn btn--primary" type="submit" disabled={loading}>
        {loading ? "Please wait…" : register ? "Create account" : "Login"}
      </button>
      <p className="section-header__text">
        {register ? (
          <Link href="/sell/login">Already registered? Login</Link>
        ) : (
          <Link href="/sell/register">New here? Register to sell</Link>
        )}
      </p>
    </form>
  );
}
