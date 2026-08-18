"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** A manual AdSense placement with a visible placeholder before AdSense is configured. */
export default function AdSenseAd({ slot }: { slot: string | undefined }) {
  const loaded = useRef(false);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!client || !slot || loaded.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      loaded.current = true;
    } catch {
      // Ad blockers and AdSense fill failures must not affect the page.
    }
  }, [client, slot]);

  return (
    <aside className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-label="Advertisement">
      <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">Advertisement</p>
      {client && slot ? (
        <ins
          className="adsbygoogle block min-h-24 overflow-hidden rounded-xl border border-line bg-card"
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="mx-auto grid h-24 max-w-[728px] place-items-center rounded-xl border border-line bg-card text-xs font-medium text-ink-muted">
          Advertisement · 728 × 90
        </div>
      )}
    </aside>
  );
}
