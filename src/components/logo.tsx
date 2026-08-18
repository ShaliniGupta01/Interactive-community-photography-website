import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-9 w-9", className)}
      aria-hidden="true"
      fill="none"
    >
      <rect x="2" y="2" width="44" height="44" rx="12" stroke="var(--color-ink)" strokeWidth="3" />
      <rect x="11" y="11" width="26" height="26" rx="7" fill="var(--color-amber)" />
      <rect x="11" y="11" width="26" height="26" rx="7" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="17.5" y="17.5" width="13" height="13" rx="3.5" fill="var(--color-brand)" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold leading-none tracking-tight", className)}>
      A City <span className="text-brand">in</span> Frames
    </span>
  );
}
