"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthModal } from "./AuthModal";
import { Icon } from "./Icon";

function accountHref(session) {
  if (session?.user) return "/account";
  if (session?.seller) return "/sell";
  if (session?.dealer) return "/dealer";
  return "";
}

export function AccountLink() {
  const [session, setSession] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    function load() {
      fetch("/api/session", { cache: "no-store" })
        .then((response) => response.json())
        .then((payload) => {
          if (active) setSession(payload);
        })
        .catch(() => {});
    }
    load();
    window.addEventListener("fwy-session", load);
    return () => {
      active = false;
      window.removeEventListener("fwy-session", load);
    };
  }, []);

  const href = accountHref(session);
  if (href) {
    return (
      <Link href={href} className="account-link">
        <Icon name="user" size={16} />
        <span>My account</span>
      </Link>
    );
  }

  return (
    <>
      <button type="button" className="account-link" onClick={() => setOpen(true)}>
        <Icon name="user" size={16} />
        <span>Login</span>
      </button>
      <AuthModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
