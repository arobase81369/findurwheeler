"use client";

import { useState } from "react";

export function ShareLink({ url, label = "Copy link" }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="share-link">
      <input readOnly value={url} aria-label="Share link" onFocus={(event) => event.target.select()} />
      <button type="button" className="btn btn--secondary btn--sm" onClick={copy}>{copied ? "Copied" : label}</button>
    </div>
  );
}
