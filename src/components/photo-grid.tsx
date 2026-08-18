import Link from "next/link";
import { ThemeChip } from "@/components/bits";
import type { PhotoDTO } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

export default function PhotoGrid({
  photos,
  className,
  columns = "columns-2 gap-4 md:columns-3 xl:columns-4",
  showStory = true,
}: {
  photos: PhotoDTO[];
  className?: string;
  columns?: string;
  showStory?: boolean;
}) {
  if (photos.length === 0) return null;

  return (
    <div className={cn(columns, className)}>
      {photos.map((p) => (
        <Link
          key={p.id}
          href={`/stories/${p.slug}`}
          className="group mb-5 block break-inside-avoid"
        >
          <figure>
            <div className="overflow-hidden rounded-2xl border border-line bg-cream">
              <img
                src={p.imageUrl}
                alt={p.imageAlt || p.title}
                loading="lazy"
                className="w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <figcaption className="pt-3">
              <div className="flex items-center justify-between gap-2">
                <ThemeChip theme={p.theme} />
                <span className="text-xs text-ink-muted">{p.createdAt ? formatDateTime(p.createdAt) : p.year}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink">
                {p.title}
              </h3>
              {p.photographer && (
                <p className="mt-0.5 text-sm text-ink-soft">by {p.photographer.name}</p>
              )}
              {showStory && p.story && (
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {p.story}
                </p>
              )}
            </figcaption>
          </figure>
        </Link>
      ))}
    </div>
  );
}
