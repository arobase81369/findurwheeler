"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AuthModal } from "./AuthModal";
import { Icon } from "./Icon";

export function AccountLink() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth")
      .then((response) => response.json())
      .then((payload) => setLoggedIn(Boolean(payload?.user?.phone)))
      .catch(() => {});
  }, []);

  if (loggedIn) {
    return (
      <Link href="/account" className="account-link">
        <Icon name="user" size={16} />
        <span>Account</span>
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
