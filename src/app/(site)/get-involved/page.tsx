import type { Metadata } from "next";
import { CalendarDays, Camera, Mail, MapPin, Users } from "lucide-react";
import { PillLink } from "@/components/bits";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join A City in Frames — free photography workshops and photo-walks across communities. No camera or experience needed.",
};

export default async function GetInvolvedPage() {
  const settings = await getSettings();
  const email = settings.contact_email || "hello@acityinframes.co.uk";
  const whatsapp = settings.whatsapp_url || "https://wa.me/";
  const instagram = settings.instagram_url || "https://www.instagram.com/";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Get involved</p>
          <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
            Come and see your community differently
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
            A City in Frames is open to everyone. You don&apos;t need a fancy camera, and you
            don&apos;t need any experience — just a bit of curiosity about the place you call home.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: Users,
                title: "Who it's for",
                text: "Anyone who lives, works or studies in Bradford — all ages, all backgrounds.",
              },
              {
                icon: Camera,
                title: "What you'll need",
                text: "Just a phone or any camera you have. We'll bring the rest.",
              },
              {
                icon: MapPin,
                title: "Where it happens",
                text: "In community spaces and on the streets of your own neighbourhood.",
              },
              {
                icon: CalendarDays,
                title: "When it runs",
                text: "Workshops and walks run throughout the year. Get in touch for the next one.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-line bg-card p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber text-ink">
                  <item.icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-xl font-bold">{item.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <aside>
          <div className="rounded-[2rem] bg-ink p-8 text-paper">
            <h2 className="font-display text-2xl font-bold">Say hello</h2>
            <p className="mt-2 text-paper/75">
              Drop us a line to find out about the next workshop near you.
            </p>
            <a
              href={`mailto:${email}`}
              className="mt-6 flex items-center gap-3 rounded-2xl bg-paper/10 p-4 transition-colors hover:bg-paper/15"
            >
              <Mail className="h-5 w-5 text-amber" />
              <span className="font-medium break-all">{email}</span>
            </a>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-2xl bg-paper/10 px-4 py-3 text-sm font-bold transition-colors hover:bg-paper/15">
                Message on WhatsApp
              </a>
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="rounded-2xl bg-paper/10 px-4 py-3 text-sm font-bold transition-colors hover:bg-paper/15">
                Follow on Instagram
              </a>
            </div>
            <div className="mt-8 border-t border-paper/15 pt-6">
              <p className="text-xs font-bold uppercase tracking-wider text-amber">
                Why take part?
              </p>
              <ul className="mt-3 space-y-2 text-sm text-paper/80">
                <li>· Learn photography skills, step by step</li>
                <li>· Meet people from your community</li>
                <li>· Have your work shown in a public exhibition</li>
                <li>· Become part of a lasting archive of Bradford</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-line bg-card p-6">
            <h2 className="font-display text-lg font-bold">Already taken part?</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              Explore the photographs your fellow residents have created.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <PillLink href="/gallery" variant="ink" className="px-4 py-2 text-xs">
                Browse the gallery
              </PillLink>
              <PillLink href="/photographers" variant="outline" className="px-4 py-2 text-xs">
                Meet the photographers
              </PillLink>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
