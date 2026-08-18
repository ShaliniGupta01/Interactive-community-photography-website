import { cn, initials } from "@/lib/utils";
import type { ThemeDTO } from "@/lib/types";

export function ThemeChip({ theme, className }: { theme: ThemeDTO | null; className?: string }) {
  if (!theme) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink",
        className,
      )}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: theme.color }}
        aria-hidden="true"
      />
      {theme.name}
    </span>
  );
}

const PALETTES = [
  "bg-brand-soft text-brand-deep",
  "bg-amber-soft text-amber-deep",
  "bg-teal-soft text-teal-deep",
  "bg-violet-soft text-violet-deep",
  "bg-sky-soft text-sky-deep",
  "bg-coral-soft text-coral-deep",
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const palette = PALETTES[hashString(name) % PALETTES.length];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-display font-bold",
        palette,
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-3xl text-center", className)}>
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
      )}
      <h2 className="mt-3 text-balance text-3xl font-bold sm:text-4xl md:text-5xl">{title}</h2>
      {intro && (
        <p className={cn("mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft", align === "center" && "mx-auto")}>
          {intro}
        </p>
      )}
    </div>
  );
}

export function PillLink({
  href,
  children,
  variant = "ink",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "ink" | "brand" | "outline" | "amber";
  className?: string;
}) {
  const styles: Record<string, string> = {
    ink: "bg-ink text-paper hover:bg-ink-soft",
    brand: "bg-brand text-white hover:bg-brand-deep",
    amber: "bg-amber text-ink hover:bg-amber-deep hover:text-paper",
    outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  };
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors",
        styles[variant],
        className,
      )}
    >
      {children}
    </a>
  );
}
