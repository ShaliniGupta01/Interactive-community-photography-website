import Link from "next/link";
import { BrandMark, Wordmark } from "@/components/logo";
import { getSettings } from "@/lib/data";

export default async function SiteFooter() {
  const s = await getSettings();
  const email = s.contact_email || "hello@acityinframes.co.uk";
  const whatsapp = s.whatsapp_url || "https://wa.me/";
  const instagram = s.instagram_url || "https://www.instagram.com/";
  const socials = [
    { key: "instagram_url", label: "Instagram" },
    { key: "facebook_url", label: "Facebook" },
    { key: "twitter_url", label: "X (Twitter)" },
  ].filter((item) => s[item.key]);

  const explore = [
    { href: "/gallery", label: "Explore the gallery" },
    { href: "/explore", label: "Explore by neighbourhood" },
    { href: "/photographers", label: "Photographer stories" },
    { href: "/collection", label: "Our Community Through Our Eyes" },
    { href: "/archive", label: "Digital archive" },
  ];
  const project = [
    { href: "/about", label: "About the project" },
    { href: "/film", label: "Community film" },
    { href: "/exhibition", label: "Exhibition" },
    { href: "/get-involved", label: "Get involved" },
    { href: "/shop", label: "Community print shop" },
    { href: "/commissions", label: "Commission a project" },
  ];

  return (
    <footer className="border-t border-line bg-ink text-paper">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark className="h-10 w-10" />
              <Wordmark className="text-lg" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/70">
              A collective visual record of everyday life, created by the people who live it.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber">Explore</h2>
            <ul className="mt-4 grid gap-2">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-paper/80 transition-colors hover:text-paper">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber">The project</h2>
            <ul className="mt-4 grid gap-2">
              {project.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-paper/80 transition-colors hover:text-paper">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber">Get in touch</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${email}`} className="rounded-full bg-amber px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-amber-soft">
                Email us
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-full border border-paper/30 px-3 py-1.5 text-xs font-bold text-paper transition-colors hover:bg-paper hover:text-ink">
                WhatsApp
              </a>
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="rounded-full border border-paper/30 px-3 py-1.5 text-xs font-bold text-paper transition-colors hover:bg-paper hover:text-ink">
                Instagram
              </a>
            </div>
            {socials.length > 0 && (
              <ul className="mt-4 grid gap-2">
                {socials.map((item) => (
                  <li key={item.key}>
                    <a
                      href={s[item.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-paper/80 transition-colors hover:text-paper"
                    >
                      {item.label} →
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper/15 pt-6 text-xs text-paper/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            A project by <span className="text-paper/90">Odyssey Media House CIC</span>, supported by Arts
            Council England.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-paper/50 transition-colors hover:text-paper">
              Team login
            </Link>
            <span>© {new Date().getFullYear()} A City in Frames</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
