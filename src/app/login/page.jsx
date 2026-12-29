"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, name, phone }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message || "Could not continue.");
        return;
      }
      router.push("/account");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="container page-section">
      <div className="auth-card">
        <h1 className="section-header__title">{mode === "register" ? "Create account" : "Login"}</h1>
        <p className="section-header__text">Use your mobile number. No email or password.</p>
        <div className="auth-card__switch">
          <button type="button" className={mode === "login" ? "is-active" : ""} onClick={() => setMode("login")}>Login</button>
          <button type="button" className={mode === "register" ? "is-active" : ""} onClick={() => setMode("register")}>Register</button>
        </div>
        <form className="lead-form" onSubmit={onSubmit}>
          {mode === "register" ? (
            <label className="field">
              <span className="field__label">Name</span>
              <input className="field__control" value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
          ) : null}
          <label className="field">
            <span className="field__label">Mobile number</span>
            <input className="field__control" inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number" value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </label>
          {message ? <p className="lead-form__status is-error">{message}</p> : null}
          <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "register" ? "Register" : "Login"}</button>
        </form>
      </div>
    </section>
  );
}
