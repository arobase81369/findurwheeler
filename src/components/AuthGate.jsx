"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DealerAuthForm } from "./DealerAuthForm";
import { SellerAuthForm } from "./SellerAuthForm";

const TABS = [
  { id: "user", label: "User" },
  { id: "seller", label: "Seller" },
  { id: "dealer", label: "Dealer" },
];

function SignedIn({ href, title, detail, onDone }) {
  return (
    <div className="gate__signed">
      <p className="gate__kicker">Already signed in</p>
      <h3>{title}</h3>
      {detail ? <p>{detail}</p> : null}
      <Link href={href} className="btn btn--primary" onClick={onDone}>My account</Link>
    </div>
  );
}

function UserForm({ onDone }) {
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
      window.dispatchEvent(new Event("fwy-session"));
      onDone?.();
      router.push("/account");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="gate__form" onSubmit={onSubmit}>
      <p>Use your mobile number. No email or password.</p>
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
      <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "register" ? "Create account" : "Continue"}</button>
    </form>
  );
}

export function AuthGate({ initial = "user", sellerMode = "login", dealerMode = "login", onDone }) {
  const [role, setRole] = useState(initial);
  const [sellerView, setSellerView] = useState(sellerMode);
  const [dealerView, setDealerView] = useState(dealerMode);
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (active) setSession(payload);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [role]);

  return (
    <div className="gate">
      <aside className="gate__aside">
        <p className="gate__mark">FindUrWheeler</p>
        <div>
          <h2>Pick up where you left off.</h2>
          <p>Your login stays on this browser, including after a refresh.</p>
        </div>
        <ul>
          <li>Save cars and see your enquiries</li>
          <li>List a used car and share the link</li>
          <li>Run your dealership leads</li>
        </ul>
      </aside>
      <div className="gate__main">
        <div className="gate__tabs" role="tablist" aria-label="Account type">
          {TABS.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={role === tab.id} className={role === tab.id ? "is-active" : ""} onClick={() => setRole(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>
        {role === "user" ? (
          session?.user ? <SignedIn href="/account" title={session.user.name || "Your account"} detail={session.user.phone} onDone={onDone} /> : <UserForm onDone={onDone} />
        ) : null}
        {role === "seller" ? (
          session?.seller ? <SignedIn href="/sell" title={session.seller.name || "Seller account"} detail={session.seller.email} onDone={onDone} /> : <SellerAuthForm mode={sellerView} onSwitch={setSellerView} onDone={onDone} />
        ) : null}
        {role === "dealer" ? (
          session?.dealer ? <SignedIn href="/dealer" title={session.dealer.name || "Dealer account"} detail={session.dealer.email} onDone={onDone} /> : <DealerAuthForm mode={dealerView} onSwitch={setDealerView} onDone={onDone} />
        ) : null}
      </div>
    </div>
  );
}
