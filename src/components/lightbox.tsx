"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MapPin,
  Share2,
  X,
} from "lucide-react";
import { Avatar, ThemeChip } from "@/components/bits";
import type { PhotoDTO } from "@/lib/types";

export default function Lightbox({
  photos,
  index,
  onClose,
  onNavigate,
}: {
  photos: PhotoDTO[];
  index: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const photo = photos[index];
  const [copied, setCopied] = useState(false);
  const touchStartX = useRef(0);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = photo ? `${origin}/gallery?photo=${photo.slug}` : "";
  const shareText = photo ? `“${photo.title}” — A City in Frames` : "";

  const prev = useCallback(
    () => onNavigate((index - 1 + photos.length) % photos.length),
    [index, photos.length, onNavigate],
  );
  const next = useCallback(
    () => onNavigate((index + 1) % photos.length),
    [index, photos.length, onNavigate],
  );

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) {
      if (dx < 0) next();
      else prev();
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  if (!photo) return null;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: photo.title, text: shareText, url: shareUrl });
      } catch {
        /* cancelled */
      }
    }
  }

  const shareLinks = [
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/95 text-paper"
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph: ${photo.title}`}
      onClick={onClose}
    >
      <div className="flex h-full flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm text-paper/70">
            {index + 1} / {photos.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full border border-paper/20 text-paper transition-colors hover:bg-paper/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_380px] lg:overflow-hidden">
          <div
            className="relative flex min-h-[48vh] items-center justify-center p-3 sm:p-6 lg:min-h-0"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={photo.imageUrl}
              alt={photo.imageAlt || photo.title}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous photograph"
                  className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink/50 text-paper backdrop-blur transition-colors hover:bg-ink/80 sm:left-4"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next photograph"
                  className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink/50 text-paper backdrop-blur transition-colors hover:bg-ink/80 sm:right-4"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          <div className="border-t border-paper/15 lg:overflow-y-auto lg:border-l lg:border-t-0">
            <div className="space-y-5 p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <ThemeChip theme={photo.theme} />
                <span className="text-xs font-semibold text-paper/50">{photo.year}</span>
              </div>

              <div>
                <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                  {photo.title}
                </h2>
                {photo.photographer && (
                  <Link
                    href={`/photographers/${photo.photographer.slug}`}
                    onClick={onClose}
                    className="mt-3 inline-flex items-center gap-3 rounded-xl border border-paper/15 p-3 transition-colors hover:bg-paper/10"
                  >
                    <Avatar name={photo.photographer.name} className="h-10 w-10 text-sm" />
                    <span>
                      <span className="block text-sm font-semibold">{photo.photographer.name}</span>
                      {photo.photographer.area && (
                        <span className="block text-xs text-paper/60">{photo.photographer.area}</span>
                      )}
                    </span>
                  </Link>
                )}
              </div>

              {photo.story && (
                <p className="text-pretty text-[15px] leading-relaxed text-paper/85">{photo.story}</p>
              )}

              <dl className="grid gap-3 border-t border-paper/15 pt-4 text-sm">
                {photo.neighbourhood && (
                  <div className="flex items-center gap-2 text-paper/80">
                    <MapPin className="h-4 w-4 text-amber" />
                    <dt className="sr-only">Neighbourhood</dt>
                    <dd>{photo.neighbourhood.name}</dd>
                  </div>
                )}
                {photo.workshopLocation && (
                  <div className="flex items-center gap-2 text-paper/80">
                    <dt className="font-semibold text-paper/50">Workshop:</dt>
                    <dd>{photo.workshopLocation}</dd>
                  </div>
                )}
              </dl>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/stories/${photo.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-amber px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-amber-deep hover:text-paper"
                >
                  Read the full story
                </Link>
                <a
                  href={photo.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-paper/10"
                >
                  Open image
                </a>
              </div>

              <div className="border-t border-paper/15 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-paper/50">
                  Share this photograph
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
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
                    onClick={copyLink}
                    className="inline-flex items-center gap-2 rounded-full border border-paper/20 px-4 py-2 text-sm font-semibold transition-colors hover:bg-paper/10"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy link"}
                  </button>
                  {shareLinks.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Share on ${s.label}`}
                      className="inline-flex items-center rounded-full border border-paper/20 px-3 py-2 text-xs font-bold transition-colors hover:bg-paper/10"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
