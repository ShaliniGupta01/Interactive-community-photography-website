import type { Metadata } from "next";
import { Building2, Camera, MapPinned } from "lucide-react";
import EnquiryForm from "@/components/enquiry-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Commission a Community Project", description: "Commission participatory photography and storytelling projects with A City in Frames." };

export default async function CommissionsPage() {
  return <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20"><div className="grid gap-10 lg:grid-cols-[1.25fr_.75fr]"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-brand">Work with us</p><h1 className="mt-3 text-balance text-4xl font-bold sm:text-6xl">Commission a community photography project.</h1><p className="mt-6 max-w-2xl text-lg text-ink-soft">We help organisations bring local voices into focus through workshops, photo walks, exhibitions and lasting digital archives.</p><EnquiryForm kind="client_project" subject="Community photography project" /></div><aside className="rounded-[2rem] bg-teal p-8 text-paper"><h2 className="text-2xl font-bold">Ideal for</h2><ul className="mt-5 space-y-4 text-paper/85"><li className="flex gap-3"><Building2 className="h-5 w-5 shrink-0 text-amber" />Councils, charities, schools and cultural organisations</li><li className="flex gap-3"><Camera className="h-5 w-5 shrink-0 text-amber" />Participation, heritage, placemaking and engagement projects</li><li className="flex gap-3"><MapPinned className="h-5 w-5 shrink-0 text-amber" />Neighbourhood campaigns and local exhibitions</li></ul></aside></div></div>;
}
