"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export default function ShareRow({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const text = `${title} — A City in Frames`;
  const tweet = encodeURIComponent(`${text} ${url}`);
  const wa = encodeURIComponent(`${text} ${url}`);
  const fb = encodeURIComponent(url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        /* cancelled */
      }
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {typeof navigator !== "undefined" && "share" in navigator && (
        <button
          type="button"
          onClick={nativeShare}
          className="inline-flex items-center gap-2 rounded-full bg-amber px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-amber-deep hover:text-paper"
        >
          <Share2 className="h-4 w-4" /> Share
        </button>
      )}
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-cream"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <a
        href={`https://twitter.com/intent/tweet?text=${tweet}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className="rounded-full border border-line bg-card px-3.5 py-2 text-sm font-bold text-ink transition-colors hover:bg-cream"
      >
        X
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${fb}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="rounded-full border border-line bg-card px-3.5 py-2 text-sm font-bold text-ink transition-colors hover:bg-cream"
      >
        Facebook
      </a>
      <a
        href={`https://wa.me/?text=${wa}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className="rounded-full border border-line bg-card px-3.5 py-2 text-sm font-bold text-ink transition-colors hover:bg-cream"
      >
        WhatsApp
      </a>
    </div>
  );
}
