import type { Metadata } from "next";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { getAllPhotos } from "@/lib/data";
import EnquiryForm from "@/components/enquiry-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Community Print Shop", description: "Own a community-made photograph and support its photographer." };

export default async function ShopPage() {
  const photos = await getAllPhotos();
  return <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
    <p className="text-xs font-bold uppercase tracking-[.2em] text-brand">Community print shop</p>
    <h1 className="mt-3 max-w-3xl text-balance text-4xl font-bold sm:text-6xl">Bring a piece of Bradford home.</h1>
    <p className="mt-5 max-w-2xl text-lg text-ink-soft">Choose a photograph you love. Print orders are arranged personally, with revenue shared fairly with the photographer.</p>
    <div className="mt-6 rounded-2xl bg-amber-soft px-5 py-4 text-sm text-amber-deep"><ShoppingBag className="mr-2 inline h-4 w-4" />To order, select a photograph and send us an enquiry. We&apos;ll confirm sizes, framing and price.</div>
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {photos.slice(0, 9).map((photo) => <article key={photo.id} className="overflow-hidden rounded-3xl border border-line bg-card"><img src={photo.imageUrl} alt={photo.imageAlt} className="aspect-[4/3] w-full object-cover" /><div className="p-5"><p className="text-xs font-bold uppercase tracking-wider text-brand">{photo.photographer?.name || "Community photographer"}</p><h2 className="mt-1 text-2xl font-bold">{photo.title}</h2><a href="#print-enquiry" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-ink underline underline-offset-4">Enquire about this print <ArrowUpRight className="h-4 w-4" /></a></div></article>)}
    </div>
    <section id="print-enquiry" className="mx-auto mt-12 max-w-2xl"><h2 className="text-3xl font-bold">Order a community print</h2><p className="mt-2 text-ink-soft">Tell us the photograph title you want, preferred size and whether you would like framing.</p><EnquiryForm kind="print_order" subject="Community print order" /></section>
    {photos.length === 0 && <p className="mt-10 rounded-3xl border border-dashed border-line p-10 text-center text-ink-soft">Prints will be available soon.</p>}
  </div>;
}
