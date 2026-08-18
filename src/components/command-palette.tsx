"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Images, MapPin, Search, Tag, User } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchItem = {
  type: "photograph" | "photographer" | "theme" | "neighbourhood" | "page";
  title: string;
  subtitle: string;
  href: string;
};

const ICONS: Record<SearchItem["type"], typeof Search> = {
  photograph: Images,
  photographer: User,
  theme: Tag,
  neighbourhood: MapPin,
  page: Search,
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // Global ⌘K / Ctrl+K shortcut.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 0);
      document.body.style.overflow = "hidden";
      if (!loaded) {
        fetch("/api/search")
          .then((r) => r.json())
          .then((d) => {
            setItems(d.results ?? []);
            setLoaded(true);
          })
          .catch(() => setLoaded(true));
      }
    } else {
      document.body.style.overflow = "";
    }
  }, [open, loaded]);

  const filtered = query.trim()
    ? items.filter((i) =>
        (i.title + " " + i.subtitle).toLowerCase().includes(query.trim().toLowerCase()),
      )
    : items;

  function go(item: SearchItem) {
    setOpen(false);
    router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[active]) go(filtered[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search the site"
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-card px-3.5 text-sm font-medium text-ink-muted transition-colors hover:border-ink/30 hover:text-ink"
      >
        <Search className="h-4 w-4" />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded-md border border-line bg-cream px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted lg:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 p-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          <div
            className="animate-pop w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search className="h-5 w-5 shrink-0 text-ink-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search photographs, people, places, pages…"
                aria-label="Search the site"
                className="w-full bg-transparent py-4 text-base text-ink outline-none placeholder:text-ink-muted"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-line px-2 py-0.5 text-xs font-semibold text-ink-muted"
              >
                Esc
              </button>
            </div>

            <ul className="max-h-[55vh] overflow-y-auto p-2" role="listbox" aria-label="Search results">
              {!loaded && <li className="px-4 py-6 text-center text-sm text-ink-muted">Loading…</li>}
              {loaded && filtered.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-ink-muted">
                  No results for “{query}”.
                </li>
              )}
              {filtered.map((item, i) => {
                const Icon = ICONS[item.type];
                return (
                  <li key={`${item.type}-${item.href}`} role="option" aria-selected={i === active}>
                    <button
                      type="button"
                      onClick={() => go(item)}
                      onMouseEnter={() => setActive(i)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left",
                        i === active ? "bg-cream" : "hover:bg-cream/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                          i === active ? "bg-amber text-ink" : "bg-cream text-ink-soft",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{item.title}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {item.subtitle || item.type}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        {item.type}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-[11px] text-ink-muted">
              <span>
                <kbd className="rounded bg-cream px-1.5 py-0.5 font-semibold">↑↓</kbd> navigate
              </span>
              <span>
                <kbd className="rounded bg-cream px-1.5 py-0.5 font-semibold">↵</kbd> open
              </span>
              <span className="ml-auto">
                <kbd className="rounded bg-cream px-1.5 py-0.5 font-semibold">⌘K</kbd> close
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
