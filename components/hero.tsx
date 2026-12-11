import Image from "next/image";
import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { Sparkle } from "@/components/sparkle";
import { WaitlistForm } from "@/components/waitlist-form";
import { brand } from "@/config/brand";

export function Hero() {
  const leftCharm = brand.preview[1];
  const rightCharm = brand.preview[3];

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0 -z-10" />

      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-7 sm:px-8 sm:pt-9 lg:pb-24">
        <div className="flex items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <nav aria-label="Main" className="flex items-center gap-5">
            <Link
              href="/shop"
              className="text-[11px] uppercase tracking-[0.22em] text-burgundy/70 transition-colors hover:text-burgundy"
            >
              Shop
            </Link>
            <Link
              href="/build"
              className="text-[11px] uppercase tracking-[0.22em] text-burgundy/70 transition-colors hover:text-burgundy"
            >
              Build a bracelet
            </Link>
            <Link
              href={brand.instagramUrl}
              className="hidden items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-burgundy/70 transition-colors hover:text-burgundy sm:inline-flex"
              aria-label={`${brand.instagramHandle} on Instagram`}
            >
              {brand.instagramHandle}
              <Sparkle className="h-3 w-3 text-burgundy/50" />
            </Link>
          </nav>
        </div>

        <div className="relative mt-12 sm:mt-16">
          {/* Decorative charms — desktop only, kept out of the accessibility tree */}
          <div
            aria-hidden="true"
            className="drift pointer-events-none absolute -left-10 top-6 hidden w-40 xl:block"
          >
            <Image
              src={leftCharm.src}
              alt=""
              width={480}
              height={480}
              className="rounded-full ring-8 ring-white/70 shadow-lift"
              sizes="160px"
            />
          </div>
          <div
            aria-hidden="true"
            className="drift pointer-events-none absolute -right-8 top-28 hidden w-36 xl:block"
            style={{ animationDelay: "-4s" }}
          >
            <Image
              src={rightCharm.src}
              alt=""
              width={480}
              height={480}
              className="rounded-full ring-8 ring-white/70 shadow-lift"
              sizes="144px"
            />
          </div>

          <div className="mx-auto max-w-3xl text-center">
            <p className="hero-rise inline-flex items-center gap-2 rounded-full border border-burgundy/15 bg-white/70 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.32em] text-burgundy backdrop-blur">
              <Sparkle className="h-3 w-3 text-burgundy/70" />
              {brand.comingSoonLabel}
              <Sparkle className="h-3 w-3 text-burgundy/70" />
            </p>

            <h1 className="hero-rise-late mt-7 font-display text-[clamp(2.6rem,8.2vw,5.1rem)] font-normal leading-[1.02] tracking-[-0.01em] text-burgundy">
              Charms for the bonds
              <span className="block italic">that stay with you.</span>
            </h1>

            <p className="hero-rise-later mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-burgundy/80 sm:text-base">
              {brand.intro}
            </p>
          </div>

          <div className="hero-rise-later mx-auto mt-9 max-w-xl sm:mt-11">
            <WaitlistForm />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.22em] text-burgundy/55">
            <span>Small batches</span>
            <span aria-hidden="true">·</span>
            <span>Silver &amp; rose gold</span>
            <span aria-hidden="true">·</span>
            <span>Designed in-house</span>
          </div>
        </div>
      </div>
    </section>
  );
}
