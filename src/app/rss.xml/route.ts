import { getAllPhotos } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const photos = await getAllPhotos();

  const items = photos
    .slice(0, 40)
    .map((p) => {
      const link = `${SITE_URL}/stories/${p.slug}`;
      const credit = [p.photographer?.name, p.neighbourhood?.name].filter(Boolean).join(" · ");
      return `<item>
      <title>${escapeXml(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escapeXml(p.story || credit || p.imageAlt)}</description>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} — Bradford Through Our Eyes</title>
    <link>${SITE_URL}</link>
    <description>Photographs and stories from Bradford residents, preserved in the digital archive.</description>
    <language>en-GB</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
