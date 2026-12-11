import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { CartButton } from "@/components/cart/cart-button";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/build", label: "Build a bracelet" },
  { href: "/#story", label: "Our story" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-burgundy/10 bg-pink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link href="/" aria-label="Kizuna home">
          <BrandLogo size="sm" priority />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[11px] uppercase tracking-[0.2em] text-burgundy/65 transition-colors hover:text-burgundy"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/account"
            className="hidden text-[11px] uppercase tracking-[0.2em] text-burgundy/65 transition-colors hover:text-burgundy sm:inline"
          >
            Account
          </Link>
          <CartButton />
        </div>
      </div>

      <nav aria-label="Main, small screens" className="border-t border-burgundy/10 md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-5 px-5 py-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[10px] uppercase tracking-[0.18em] text-burgundy/65"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
