import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">404</p>
        <h1 className="mt-2 font-display text-5xl font-bold">That frame is out of focus</h1>
        <p className="mt-3 text-ink-soft">We couldn&apos;t find the page you were looking for.</p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-ink-soft"
        >
          Back to the gallery
        </Link>
      </div>
    </div>
  );
}
