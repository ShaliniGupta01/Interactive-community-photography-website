import type { Metadata } from "next";
import { Camera, Footprints, Images } from "lucide-react";
import { PillLink, SectionHeading } from "@/components/bits";
import { getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About the Project",
  description:
    "A City in Frames is a community photography and storytelling project by Odyssey Media House CIC, supported by Arts Council England.",
};

export default async function AboutPage() {
  const stats = await getStats();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">About the project</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          A city, captured by its people
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">
          A City in Frames is a community photography and storytelling project by Odyssey Media
          House CIC, supported by Arts Council England. It helps people across communities learn to
          use their mobile phones and cameras to take meaningful photographs — and to tell stories
          about the places where they live.
        </p>
      </div>

      <div className="mt-12 rounded-[2rem] bg-ink p-8 text-paper sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber">A simple idea</p>
        <p className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">
          Every place should be seen through the eyes of the people who live there.
        </p>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6 text-lg leading-relaxed text-ink-soft">
          <p>
            Through free photography workshops, guided photo-walks and creative curation sessions,
            participants develop practical photography skills, explore their neighbourhoods,
            connect with others and build confidence in telling their own stories.
          </p>
          <p>
            Participants learn how to capture people, buildings, streets, everyday moments,
            identity and community through photography. Their work contributes to a public
            exhibition and to this online gallery — a lasting digital archive celebrating the
            diversity of Bradford.
          </p>
        </div>
        <div>
          <dl className="grid grid-cols-2 gap-4">
            {[
              { label: "Photographs", value: stats.photos },
              { label: "Photographers", value: stats.photographers },
              { label: "Neighbourhoods", value: stats.neighbourhoods },
              { label: "Themes", value: stats.themes },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl border border-line bg-card p-6">
                <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {s.label}
                </dt>
                <dd className="mt-1 font-display text-4xl font-bold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-16">
        <SectionHeading eyebrow="How it works" title="From first frame to the wall" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Camera,
              title: "Free workshops",
              text: "Open to everyone, no experience needed. Residents learn framing, light, and how to see their streets with fresh eyes.",
            },
            {
              icon: Footprints,
              title: "Guided photo-walks",
              text: "Small groups explore their neighbourhoods together, capturing people, buildings and everyday moments.",
            },
            {
              icon: Images,
              title: "Curation & exhibition",
              text: "Participants choose their strongest work, building a public exhibition and a permanent online archive.",
            },
          ].map((step) => (
            <div key={step.title} className="rounded-3xl border border-line bg-card p-7">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
                <step.icon className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-bold">{step.title}</h2>
              <p className="mt-2 leading-relaxed text-ink-soft">{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-line bg-cream/60 p-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold">Want to get involved?</h2>
          <p className="mt-1 max-w-xl text-ink-soft">
            Workshops are free, fun and open to everyone in our community.
          </p>
        </div>
        <PillLink href="/get-involved" variant="ink" className="shrink-0">
          Get involved
        </PillLink>
      </div>
    </div>
  );
}
