"use client";

import { useRef, useState } from "react";
import { AlertCircle, LoaderCircle, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Reliable fallback while the final documentary URL is not configured.
 * This is deliberately labelled as a project preview in the UI.
 */
export const COMMUNITY_PREVIEW_URL = "/video/community-preview.mp4";
export const COMMUNITY_PREVIEW_POSTER =
  "https://images.pexels.com/videos/33632172/chicago-horner-park-meetup-photo-meetup-33632172.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=720&w=1280";

function getEmbedUrl(url: string): { kind: "youtube" | "vimeo"; src: string } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const youtube = trimmed.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?.*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/i,
  );
  if (youtube) {
    return {
      kind: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0&modestbranding=1`,
    };
  }

  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeo) {
    return {
      kind: "vimeo",
      src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&title=0&byline=0&portrait=0`,
    };
  }

  return null;
}

export default function FilmPlayer({
  videoUrl,
  poster,
  title = "A City in Frames — community documentary",
  compact = false,
  className,
}: {
  videoUrl?: string | null;
  poster: string;
  title?: string;
  compact?: boolean;
  className?: string;
}) {
  const configuredUrl = videoUrl?.trim() || "";
  const isPreview = !configuredUrl;
  const initialDirectUrl = configuredUrl || COMMUNITY_PREVIEW_URL;
  const embed = configuredUrl ? getEmbedUrl(configuredUrl) : null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [usingFallback, setUsingFallback] = useState(isPreview);

  const directUrl = failed && configuredUrl ? COMMUNITY_PREVIEW_URL : initialDirectUrl;
  const effectivePoster = usingFallback ? COMMUNITY_PREVIEW_POSTER : poster;

  async function play() {
    setLoading(true);
    setActive(true);
    if (!embed || failed) {
      try {
        await videoRef.current?.play();
      } catch {
        setLoading(false);
      }
    }
  }

  function onDirectError() {
    // If the team-provided direct source fails, seamlessly switch to the
    // reliable preview rather than leaving visitors with a dead player.
    if (configuredUrl && directUrl !== COMMUNITY_PREVIEW_URL) {
      setFailed(true);
      setUsingFallback(true);
      setActive(false);
      setLoading(false);
    }
  }

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden bg-ink",
        compact ? "rounded-3xl border border-paper/15" : "rounded-[2rem] border border-line",
        className,
      )}
    >
      {embed && active && !failed ? (
        <iframe
          src={embed.src}
          title={title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setLoading(false)}
        />
      ) : (
        <video
          ref={videoRef}
          key={directUrl}
          className="h-full w-full object-cover"
          controls={active}
          controlsList="nodownload"
          playsInline
          preload="metadata"
          poster={effectivePoster}
          aria-label={usingFallback ? "Play the A City in Frames project preview" : title}
          onPlaying={() => {
            setLoading(false);
            setActive(true);
          }}
          onPause={() => setLoading(false)}
          onError={onDirectError}
        >
          <source src={directUrl} type={directUrl.toLowerCase().includes(".webm") ? "video/webm" : "video/mp4"} />
          Your browser does not support HTML video.
        </video>
      )}

      {!active && (
        <button
          type="button"
          onClick={play}
          className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-ink/75 via-ink/20 to-ink/15 text-paper"
          aria-label={usingFallback ? "Play project preview" : "Play community documentary"}
        >
          <span className="text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-amber text-ink shadow-2xl transition-transform group-hover:scale-105 group-active:scale-95">
              {loading ? (
                <LoaderCircle className="h-8 w-8 animate-spin" />
              ) : (
                <Play className="ml-1 h-8 w-8" fill="currentColor" />
              )}
            </span>
            <span className="mt-4 block font-display text-xl font-bold sm:text-2xl">
              {usingFallback ? "Play project preview" : "Play the community film"}
            </span>
            <span className="mt-1 block text-xs font-medium text-paper/75">
              {usingFallback ? "Short preview · sound optional" : embed ? `Opens ${embed.kind === "youtube" ? "YouTube" : "Vimeo"} player` : "Use controls for sound and fullscreen"}
            </span>
          </span>
        </button>
      )}

      {usingFallback && active && (
        <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-paper backdrop-blur">
          <AlertCircle className="h-3.5 w-3.5 text-amber" /> Project preview
        </div>
      )}
    </div>
  );
}
