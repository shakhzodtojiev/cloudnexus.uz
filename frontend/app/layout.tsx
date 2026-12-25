import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getSite, SITE_URL } from "@/lib/api";
import { uz } from "@/lib/uz";

import "./globals.css";

// Barcha sahifalar so'rov kelganda chiziladi: kontent admin paneldan o'zgaradi.
export const dynamic = "force-dynamic";

const body = localFont({
  src: "./fonts/commissioner-body.woff2",
  weight: "400 700",
  variable: "--font-body",
});

const display = localFont({
  src: "./fonts/commissioner-display.woff2",
  weight: "800",
  variable: "--font-display",
});

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: uz.brand, template: `%s | ${uz.brand}` },
    description: uz.description,
    openGraph: { siteName: uz.brand, locale: "uz_UZ", type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <html lang="uz" className={`${body.variable} ${display.variable}`}>
      <body>
        <a className="skip" href="#matn">
          {uz.nav.skip}
        </a>
        <Header site={site} />
        <main id="matn">{children}</main>
        <Footer site={site} />
      </body>
    </html>
  );
}
