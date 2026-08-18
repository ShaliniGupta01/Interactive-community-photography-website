"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "acf-photographer-signup-prompt";
const FIVE_MINUTES_MS = 5 * 60 * 1000;

type PromptStorage = {
  shownAt?: number;
  dismissedAt?: number;
};

export default function PhotographerSignupPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/photographers")) return;

    const now = Date.now();
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ shownAt: now }));
      return;
    }

    try {
      const stored = JSON.parse(raw) as PromptStorage;
      if (stored.dismissedAt) return;

      if (!stored.shownAt) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, shownAt: now }));
        return;
      }

      if (now - stored.shownAt >= FIVE_MINUTES_MS) {
        setVisible(true);
      }
    } catch {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ shownAt: now }));
    }
  }, [pathname]);

  const dismiss = () => {
    const next: PromptStorage = { dismissedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setVisible(false);
  };

  if (!visible || pathname?.startsWith("/photographers")) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl border border-brand/30 bg-ink px-4 py-3 text-paper shadow-lg shadow-brand/10 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:left-auto sm:w-[420px]">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-soft">Photographers</p>
          <h2 className="mt-1 text-base font-semibold">Share your work with the wider community</h2>
          <p className="mt-1 text-sm text-paper/80">Create your profile and publish your photos to the public archive.</p>
        </div>
        <button
          type="button"
          aria-label="Dismiss photographer signup prompt"
          onClick={dismiss}
          className="text-sm font-medium text-paper/70 transition hover:text-paper"
        >
          Close
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <Link href="/photographers/signup" className="inline-flex items-center rounded-full bg-brand px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-brand-light">
          Sign up now
        </Link>
        <Link href="/photographers/login" className="text-sm font-medium text-brand-soft hover:text-brand-light">
          Log in
        </Link>
      </div>
    </div>
  );
}
