import type { Metadata } from "next";
import Link from "next/link";

import { GiftSetCard } from "@/components/shop/gift-set-card";
import { ProductCard } from "@/components/shop/product-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Sparkle } from "@/components/sparkle";
import {
  getCategoriesWithCounts,
  getGiftSets,
  getShopProducts,
  type CategoryWithCount,
  type ShopProduct,
} from "@/lib/catalogue";
import { isDatabaseConfigured } from "@/lib/db";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Shop the charms",
  description:
    "Browse the Kizuna Italian charm bracelet collection: silver, rose gold and enamel charms, plus curated gift sets.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ category?: string }>;

function SetupNotice() {
  return (
    <div className="rounded-charm bg-white p-8 text-center shadow-soft ring-1 ring-white/60">
      <h2 className="font-display text-3xl text-burgundy">The shop is almost ready</h2>
      <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-burgundy/65">
        The catalogue is not connected yet. Join the waitlist and we will email you the moment it
        opens.
      </p>
      <Link
        href="/#waitlist"
        className="mt-6 inline-flex rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white"
      >
        Join the waitlist
      </Link>
    </div>
  );
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const activeCategory = params.category?.trim() ?? "";

  let categories: CategoryWithCount[] = [];
  let products: ShopProduct[] = [];
  let giftSets: Awaited<ReturnType<typeof getGiftSets>> = [];
  let failed = false;

  if (!isDatabaseConfigured()) {
    failed = true;
  } else {
    try {
      [categories, products, giftSets] = await Promise.all([
        getCategoriesWithCounts(),
        getShopProducts(activeCategory ? { categorySlug: activeCategory } : {}),
        getGiftSets(),
      ]);
    } catch (error) {
      console.error("[shop] catalogue load failed", error);
      failed = true;
    }
  }

  const visibleCategories = categories.filter(
    (category) => category.productCount > 0 || category.slug === activeCategory,
  );
  const activeLabel = categories.find((category) => category.slug === activeCategory)?.name;

  return (
    <div className="min-h-dvh bg-pink">
      <SiteHeader />

      <main id="main">
        <section className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
          <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-burgundy/55">
            <Sparkle className="h-3 w-3" />
            The collection
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-[clamp(2.6rem,6vw,4.4rem)] leading-none text-burgundy">
              {activeLabel ?? "Charms to keep"}
            </h1>
            <p className="max-w-sm text-[14px] leading-relaxed text-burgundy/65">
              Every link clicks into the next. Start with one, or collect a story.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 sm:px-8" aria-label="Filter charms">
          <div className="flex flex-wrap gap-2">
            <FilterChip href="/shop" label="All charms" active={!activeCategory} />
            {visibleCategories.map((category) => (
              <FilterChip
                key={category.id}
                href={`/shop?category=${category.slug}`}
                label={category.name}
                active={category.slug === activeCategory}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8">
          {failed ? (
            <SetupNotice />
          ) : products.length === 0 ? (
            <div className="rounded-charm bg-white p-10 text-center shadow-soft ring-1 ring-white/60">
              <h2 className="font-display text-3xl text-burgundy">No charms here yet</h2>
              <p className="mt-2 text-[14px] text-burgundy/65">
                Try another filter — new charms arrive every few weeks.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex rounded-full border border-burgundy/25 px-5 py-2.5 text-sm"
              >
                See all charms
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
              <p className="mt-6 text-center text-[12px] text-burgundy/50">
                {products.length} {products.length === 1 ? "charm" : "charms"} shown. Every charm
                fits every Kizuna bracelet.
              </p>
            </>
          )}
        </section>

        {giftSets.length > 0 ? (
          <section id="gift-sets" className="border-y border-burgundy/10 bg-pink-soft/50">
            <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
              <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-burgundy/55">
                <Sparkle className="h-3 w-3" />
                Gift sets
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3rem)] leading-none text-burgundy">
                Ready to give.
              </h2>
              <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-burgundy/65">
                Curated sets, wrapped and ready. Each one can be added to as their story grows.
              </p>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {giftSets.map((giftSet) => (
                  <GiftSetCard key={giftSet.id} giftSet={giftSet} />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-charm bg-burgundy p-7 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="font-display text-3xl leading-tight">Not sure where to start?</h2>
              <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/75">
                Build a bracelet charm by charm, choose the finish, and unlock a free bracelet base
                at six charms.
              </p>
            </div>
            <Link
              href="/build"
              className="inline-flex shrink-0 rounded-full bg-white px-6 py-3 text-sm font-medium text-burgundy"
            >
              Build your bracelet
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function FilterChip({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
        active
          ? "bg-burgundy text-white shadow-chip"
          : "bg-white/80 text-burgundy/70 ring-1 ring-burgundy/10 hover:text-burgundy",
      )}
    >
      {label}
    </Link>
  );
}
