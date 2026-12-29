"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import "./lead-modal.css";

export function AuthModal({ open, onClose }) {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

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
      onClose();
      router.push("/account");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!open || !mounted) return null;

  return createPortal(
    <div className="lead-modal" role="presentation">
      <button type="button" className="lead-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="lead-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <div className="lead-modal__header">
          <h2 id="auth-title">{mode === "register" ? "Create account" : "Login"}</h2>
          <button type="button" className="lead-modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <form className="lead-form auth-modal__form" onSubmit={onSubmit}>
          <p className="section-header__text">Use your mobile number. No email or password.</p>
          <div className="auth-card__switch">
            <button type="button" className={mode === "login" ? "is-active" : ""} onClick={() => setMode("login")}>Login</button>
            <button type="button" className={mode === "register" ? "is-active" : ""} onClick={() => setMode("register")}>Register</button>
          </div>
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
    </div>,
    document.body,
  );
}
