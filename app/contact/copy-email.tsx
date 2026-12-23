"use client";

import { useEffect, useState } from "react";

/** Puts the address on the clipboard. If the browser refuses, opens an email instead. */
export function CopyEmail({ email, className }: { email: string; className: string }) {
  const [copied, setCopied] = useState(0);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(0), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied((times) => times + 1);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button type="button" onClick={copy} className={`${className} w-full cursor-pointer text-left`}>
      Email
      <span className="label mt-2 block text-quiet">
        {email}{" "}
        <span role="status" className="text-signal">
          {copied ? "Copied" : ""}
        </span>
      </span>
    </button>
  );
}
