import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";
import { CartProvider } from "@/components/cart/cart-provider";
import { brand } from "@/config/brand";

/**
 * Fonts are served from app/fonts instead of next/font/google so the build
 * never needs to download from Google. Both files are the latin subset of the
 * variable fonts (weight range 100–900 and 300–700).
 */
const jost = localFont({
  src: "./fonts/jost-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-jost",
  display: "swap",
});

/**
 * Placeholder display face for the wordmark until the licensed Tropika file
 * arrives. To switch: drop the font in public/fonts and replace this with
 * next/font/local, then update --font-display in app/globals.css.
 */
const logoFace = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-latin.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-italic-latin.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-logo-face",
  display: "swap",
});

const title = "Kizuna | Jewellery, Coming Soon";
const description =
  "Kizuna is a new jewellery house — keep the connection with charm bracelets, pendants, watches and bracelets, chosen one piece at a time. Join the waitlist for first access, a launch discount and first pick of new pieces.";

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: {
    default: title,
    template: `%s | ${brand.name}`,
  },
  description,
  applicationName: brand.name,
  keywords: [
    "Kizuna",
    "Italian charm bracelets",
    "charm bracelet",
    "pendants",
    "watches",
    "modular charms",
    "silver charms",
    "rose gold charms",
    "UAE jewellery",
  ],
  authors: [{ name: brand.name }],
  creator: brand.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: "en_AE",
    url: "/",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffcee7",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jost.variable} ${logoFace.variable}`}>
      <body className="min-h-dvh bg-pink text-burgundy antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
