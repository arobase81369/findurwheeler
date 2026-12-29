"use client";

import { useRouter } from "next/navigation";

export function AccountLogout() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn--secondary btn--sm"
      onClick={async () => {
        await fetch("/api/auth", { method: "DELETE" });
        router.push("/");
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}
