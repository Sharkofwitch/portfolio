"use client";

import { useState } from "react";

/**
 * Postal address, deliberately not printed in plain text: blurred
 * placeholder lines with a reveal that explains the address is
 * available on request by email.
 */
export default function AddressReveal() {
  const [revealed, setRevealed] = useState(false);

  if (revealed) {
    return (
      <p className="font-serif text-[16px] leading-[1.8]">
        Available on request — please write to{" "}
        <a
          href="mailto:contact@szark.org"
          className="border-b border-accent hover:text-accent transition-colors"
        >
          contact@szark.org
        </a>
        .
      </p>
    );
  }

  return (
    <div>
      <div aria-hidden="true" className="select-none">
        <p className="font-serif text-[16px] leading-[1.8] blur-[6px] opacity-70">
          Musterstraße 12
          <br />
          33100 Paderborn, Germany
        </p>
      </div>
      <button
        type="button"
        onClick={() => setRevealed(true)}
        className="mt-3 text-[11px] tracking-[0.16em] uppercase border-b border-accent pb-1 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        Show address
      </button>
    </div>
  );
}
