import type { Metadata } from "next";
import { Card } from "@/components/admin/forms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Onboarding Guide" };

const STEPS: { title: string; body: string }[] = [
  {
    title: "1 · Add a photograph",
    body: "Go to Photographs → “Add photograph”. Give it a title, upload an image (or paste an image URL), and write the caption/story. Then choose the photographer, theme and neighbourhood, and tick “Featured” to put it on the homepage or “In the collection” for the Bradford Through Our Eyes set.",
  },
  {
    title: "2 · Edit a caption",
    body: "In Photographs, find the image and click the pencil icon. Change any field, then “Save photograph”. Changes appear on the site immediately.",
  },
  {
    title: "3 · Add a photographer",
    body: "Go to Photographers → “Add photographer”. Enter their name and area, plus their statement, bio and what photography means to them. You can then attach photographs to them from the Photographs editor.",
  },
  {
    title: "4 · Add an event or exhibition",
    body: "Go to Exhibitions → “Add event”. Add the venue, dates, opening times and any visitor information. Mark it “Upcoming”, “Now showing” or “Past” so it appears in the right place.",
  },
  {
    title: "5 · Add the community film",
    body: "Go to Site settings and paste a YouTube, Vimeo, MP4 or WebM link into “Documentary video URL”. As soon as it is saved, the homepage and Film page will use it automatically. Until then, both show a playable project preview.",
  },
  {
    title: "6 · Change the login details",
    body: "Use “Change password” in Site settings. We recommend every member of the team signs in with the shared account to start, then you can change the password regularly.",
  },
];

const TIPS: string[] = [
  "Write a short, descriptive alt text for every photograph — it's how screen-reader users experience the image.",
  "Keep captions personal and in the photographer's own words where possible.",
  "Upload square or landscape images where you can; the gallery adapts to any shape.",
  "Use the “Featured” tick sparingly so the homepage stays a true highlight reel.",
];

export default function AdminGuidePage() {
  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Onboarding guide</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
          Running the site, no code needed
        </h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          A quick walkthrough of everything the team can do from this studio. If you can add a photo
          to your phone, you can run the gallery.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {STEPS.map((s) => (
          <Card key={s.title}>
            <h2 className="font-display text-lg font-bold text-ink">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.body}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-bold">Good to know</h2>
        <ul className="mt-3 grid gap-2">
          {TIPS.map((t) => (
            <li key={t} className="flex gap-2 text-sm text-ink-soft">
              <span className="text-brand">•</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6 bg-amber-soft">
        <h2 className="font-display text-lg font-bold text-amber-deep">Default sign-in</h2>
        <p className="mt-2 text-sm text-amber-deep">
          The site ships with a shared account — username <strong>admin</strong>, password{" "}
          <strong>bradford2026</strong>. Change it in Site settings after your first sign-in.
        </p>
      </Card>
    </div>
  );
}
