"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SIZES = [
  { value: "100%", name: "Standard text size", visual: "text-xs" },
  { value: "115%", name: "Large text size", visual: "text-sm" },
  { value: "130%", name: "Extra-large text size", visual: "text-base" },
];

export default function TextSizeControl() {
  const [size, setSize] = useState("100%");

  useEffect(() => {
    const stored = localStorage.getItem("acf-text-size");
    if (stored) {
      setSize(stored);
      document.documentElement.style.fontSize = stored;
    }
  }, []);

  function apply(value: string) {
    setSize(value);
    document.documentElement.style.fontSize = value;
    localStorage.setItem("acf-text-size", value);
  }

  return (
    <div
      role="group"
      aria-label="Text size"
      className="flex items-center gap-0.5 rounded-full border border-line bg-card p-0.5"
    >
      {SIZES.map((s) => (
        <button
          key={s.value}
          type="button"
          onClick={() => apply(s.value)}
          aria-label={s.name}
          aria-pressed={size === s.value}
          className={cn(
            "rounded-full px-2.5 py-1 font-bold leading-none transition-colors",
            s.visual,
            size === s.value
              ? "bg-ink text-paper"
              : "text-ink-soft hover:bg-cream hover:text-ink",
          )}
        >
          A
        </button>
      ))}
    </div>
  );
}
