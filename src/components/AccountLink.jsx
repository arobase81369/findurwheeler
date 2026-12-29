"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export function AccountLink() {
  const [label, setLabel] = useState("Login");

  useEffect(() => {
    fetch("/api/auth")
      .then((response) => response.json())
      .then((payload) => {
        if (payload?.user?.phone) setLabel("Account");
      })
      .catch(() => {});
  }, []);

  return (
    <Link href={label === "Account" ? "/account" : "/login"} className="account-link">
      <Icon name="user" size={16} />
      <span>{label}</span>
    </Link>
  );
}
