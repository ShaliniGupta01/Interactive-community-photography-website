"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { BrandMark, Wordmark } from "@/components/logo";
import { logoutAction } from "@/lib/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/photos", label: "Photographs" },
  { href: "/admin/photographers", label: "Photographers" },
  { href: "/admin/photographers/activity", label: "Account activity" },
  { href: "/admin/inbox", label: "Updates & enquiries" },
  { href: "/admin/taxonomy", label: "Themes & areas" },
  { href: "/admin/exhibitions", label: "Exhibitions" },
  { href: "/admin/settings", label: "Site settings" },
  { href: "/admin/guide", label: "Guide" },
];

export default function AdminChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="flex flex-col border-b border-line bg-ink text-paper lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2.5 border-b border-paper/10 px-5 py-4">
          <BrandMark className="h-9 w-9" />
          <div>
            <Wordmark className="block text-base" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber">
              Content studio
            </p>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-col lg:overflow-visible" aria-label="Admin">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-amber text-ink"
                    : "text-paper/75 hover:bg-paper/10 hover:text-paper",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden gap-2 border-t border-paper/10 px-5 py-4 lg:flex lg:flex-col">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-paper/75 transition-colors hover:bg-paper/10 hover:text-paper"
          >
            <ExternalLink className="h-4 w-4" /> View live site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-paper/75 transition-colors hover:bg-paper/10 hover:text-paper"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </form>
        </div>
      </aside>

      {/* Content */}
      <div className="lg:min-w-0">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-3 lg:hidden">
          <p className="text-sm font-semibold text-ink-soft">A City in Frames — CMS</p>
          <div className="flex items-center gap-2">
            <Link href="/" className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
              View site
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">
                Log out
              </button>
            </form>
          </div>
        </div>
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
