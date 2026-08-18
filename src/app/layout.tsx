import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "A City in Frames — Eyes Across the World",
    template: "%s — A City in Frames",
  },
  description:
    "A community photography and storytelling project by Odyssey Media House CIC. Explore the world through the eyes of the people who live it.",
  openGraph: {
    title: "A City in Frames — Eyes Across the World",
    description:
      "Photographs and stories from communities around the world. Discover the people, places and everyday moments that make our communities unique.",
    type: "website",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  return (
    <html lang="en-GB">
      <body className="bg-paper text-ink antialiased">
        {adsenseClient && (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
        {children}
      </body>
    </html>
  );
}
