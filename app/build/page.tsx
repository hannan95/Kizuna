import type { Metadata } from "next";
import Link from "next/link";

import { BraceletBuilder } from "@/components/build/bracelet-builder";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Sparkle } from "@/components/sparkle";
import {
  getCategoriesWithCounts,
  getShopProducts,
  type CategoryWithCount,
  type ShopProduct,
} from "@/lib/catalogue";
import { isDatabaseConfigured } from "@/lib/db";

export const metadata: Metadata = {
  title: "Build your bracelet",
  description:
    "Pick a finish, choose your charms and build a Kizuna Italian charm bracelet one link at a time.",
  alternates: { canonical: "/build" },
};

export const dynamic = "force-dynamic";

const faqs = [
  {
    question: "How many charms do I need?",
    answer:
      "A full bracelet uses 16 to 18 links, so most people start with six to nine and add over time. A starter chain and a free bracelet base at six charms are included.",
  },
  {
    question: "Do all charms fit the same bracelet?",
    answer:
      "Yes. Every Kizuna charm uses the standard Italian link, so it fits every Kizuna bracelet and starter chain, whatever the finish.",
  },
  {
    question: "Can I change my bracelet later?",
    answer:
      "Always. Links slip on and off with the bracelet tool, so you can rearrange or add a charm whenever a new memory arrives.",
  },
  {
    question: "What are the rewards?",
    answer:
      "Three charms add a free charm pouch, six add a free bracelet base, and twelve unlock free delivery in the UAE. Rewards apply automatically in your bag.",
  },
  {
    question: "When will my order ship?",
    answer:
      "Orders leave in 1–2 working days. Delivery in the UAE takes 3–5 working days. Checkout opens with the store launch.",
  },
];

export default async function BuildPage() {
  let products: ShopProduct[] = [];
  let categories: CategoryWithCount[] = [];
  let failed = false;

  if (!isDatabaseConfigured()) {
    failed = true;
  } else {
    try {
      [products, categories] = await Promise.all([getShopProducts(), getCategoriesWithCounts()]);
    } catch (error) {
      console.error("[build] catalogue load failed", error);
      failed = true;
    }
  }

  return (
    <div className="min-h-dvh bg-pink">
      <SiteHeader />

      <main id="main">
        <section className="mx-auto max-w-6xl px-5 pb-6 pt-10 sm:px-8 sm:pt-14">
          <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-burgundy/55">
            <Sparkle className="h-3 w-3" />
            Build your bracelet
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.6rem,6vw,4.4rem)] leading-[1.02] text-burgundy">
            Start with one link. Add what matters.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-burgundy/70">
            Filter by theme, tap the charms you want, and add the whole bracelet to your bag. Six
            charms unlock a free bracelet base.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          {failed ? (
            <div className="rounded-charm bg-white p-8 text-center shadow-soft ring-1 ring-white/60">
              <h2 className="font-display text-3xl text-burgundy">The charms are on their way</h2>
              <p className="mt-3 text-[14px] text-burgundy/65">
                The builder will open with the shop. Join the waitlist for first access.
              </p>
              <Link
                href="/#waitlist"
                className="mt-5 inline-flex rounded-full bg-burgundy px-6 py-3 text-sm text-white"
              >
                Join the waitlist
              </Link>
            </div>
          ) : (
            <BraceletBuilder products={products} categories={categories} />
          )}
        </section>

        <section className="border-y border-burgundy/10 bg-pink-soft/50">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-burgundy/55">
                <Sparkle className="h-3 w-3" />
                Good to know
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3rem)] leading-none text-burgundy">
                Questions, answered.
              </h2>
              <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-burgundy/65">
                Still unsure? Message us on Instagram — a real person answers.
              </p>
            </div>

            <div className="divide-y divide-burgundy/10 rounded-charm bg-white/80 px-5 shadow-soft ring-1 ring-white/60">
              {faqs.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-[14px] font-medium text-burgundy">
                    {item.question}
                    <span aria-hidden="true" className="text-burgundy/40 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 pr-6 text-[13px] leading-relaxed text-burgundy/70">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-charm bg-white p-7 shadow-soft ring-1 ring-white/60 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-3xl leading-tight text-burgundy">
                Want a set picked for you?
              </h2>
              <p className="mt-2 max-w-md text-[14px] leading-relaxed text-burgundy/65">
                Our ready-made gift sets pair the charms that sell together.
              </p>
            </div>
            <Link
              href="/shop#gift-sets"
              className="inline-flex shrink-0 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white"
            >
              See gift sets
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
