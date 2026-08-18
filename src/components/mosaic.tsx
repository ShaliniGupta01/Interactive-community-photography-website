"use client";

import Link from "next/link";
import type { PhotoDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

const SPANS = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "",
  "md:col-span-2",
  "",
  "md:col-span-2",
  "",
  "md:col-span-2 md:row-span-2",
  "md:col-span-2",
  "",
];

const DURATIONS = ["14s", "17s", "20s", "16s", "19s", "15s"];

export default function Mosaic({ photos }: { photos: PhotoDTO[] }) {
  if (photos.length === 0) return null;

  return (
    <div className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[176px] md:grid-cols-4">
      {photos.map((p, i) => (
        <Link
          key={p.id}
          href={`/gallery?theme=${p.theme?.slug ?? ""}`}
          aria-label={`${p.title} — ${p.theme?.name ?? "photograph"}`}
          className={cn(
            "group relative overflow-hidden rounded-2xl border border-line",
            SPANS[i % SPANS.length],
          )}
        >
          <img
            src={p.imageUrl}
            alt=""
            className="mosaic-media h-full w-full object-cover"
            style={{
              animationDelay: `${(i % 5) * -2.5}s`,
              animationDuration: DURATIONS[i % DURATIONS.length],
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent transition-opacity duration-300 group-hover:from-ink/95" />
          <div className="absolute inset-x-0 bottom-0 p-3">
            {p.theme && (
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber sm:text-[11px]">
                {p.theme.name}
              </p>
            )}
            <p className="truncate font-display text-sm font-semibold text-paper sm:text-base">
              {p.title}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
