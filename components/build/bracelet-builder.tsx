"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useCart } from "@/components/cart/cart-provider";
import type { CategoryWithCount, ShopProduct } from "@/lib/catalogue";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { REWARD_TIERS } from "@/lib/rewards";

export function BraceletBuilder({
  products,
  categories,
}: {
  products: ShopProduct[];
  categories: CategoryWithCount[];
}) {
  const { add } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const categoriesWithProducts = categories.filter((category) =>
    products.some((product) => product.categorySlug === category.slug),
  );

  const visible = useMemo(
    () =>
      activeCategory === "all"
        ? products
        : products.filter((product) => product.categorySlug === activeCategory),
    [products, activeCategory],
  );

  const selectedProducts = useMemo(
    () =>
      selected
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is ShopProduct => Boolean(product)),
    [selected, products],
  );

  const subtotal = selectedProducts.reduce((sum, product) => sum + product.priceFils, 0);
  const nextTier = REWARD_TIERS.find((tier) => tier.charms > selectedProducts.length) ?? null;

  function toggle(product: ShopProduct) {
    if (product.stock <= 0) return;
    setMessage(null);
    setSelected((current) =>
      current.includes(product.id)
        ? current.filter((id) => id !== product.id)
        : [...current, product.id],
    );
  }

  function addAll() {
    if (selectedProducts.length === 0) {
      setMessage("Pick at least one charm first.");
      return;
    }

    for (const product of selectedProducts) {
      add({
        id: `product-${product.id}`,
        kind: "charm",
        slug: product.slug,
        name: product.name,
        priceFils: product.priceFils,
        imageUrl: product.imageUrl,
      });
    }

    setMessage(
      `${selectedProducts.length} ${selectedProducts.length === 1 ? "charm" : "charms"} added to your bag.`,
    );
    setSelected([]);
  }

  return (
    <div className="pb-40">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter charms by theme">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          aria-pressed={activeCategory === "all"}
          className={chipClass(activeCategory === "all")}
        >
          All charms
        </button>
        {categoriesWithProducts.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setActiveCategory(category.slug)}
            aria-pressed={activeCategory === category.slug}
            className={chipClass(activeCategory === category.slug)}
          >
            {category.name}
          </button>
        ))}
      </div>

      {message ? (
        <p role="status" className="mt-4 rounded-2xl bg-white px-4 py-3 text-[13px] text-burgundy shadow-soft">
          {message}
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {visible.map((product) => {
          const isSelected = selected.includes(product.id);
          const soldOut = product.stock <= 0;

          return (
            <button
              key={product.id}
              type="button"
              onClick={() => toggle(product)}
              disabled={soldOut}
              aria-pressed={isSelected}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-charm bg-white text-left shadow-soft ring-1 transition-all duration-300",
                isSelected
                  ? "ring-2 ring-burgundy -translate-y-1"
                  : "ring-white/60 hover:-translate-y-1",
                soldOut ? "opacity-60" : "",
              )}
            >
              <span className="relative block aspect-square w-full overflow-hidden bg-pink-mist">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.altText ?? product.name}
                    fill
                    sizes="(min-width: 1024px) 23vw, 45vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : null}
              </span>

              <span className="flex flex-1 flex-col p-4">
                <span className="font-display text-lg leading-tight text-burgundy">
                  {product.name}
                </span>
                <span className="mt-1 text-[12px] text-burgundy/55">
                  {formatPrice(product.priceFils)}
                </span>
              </span>

              <span
                className={cn(
                  "absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full text-sm font-medium shadow-chip transition-colors",
                  isSelected ? "bg-burgundy text-white" : "bg-white/90 text-burgundy",
                )}
                aria-hidden="true"
              >
                {isSelected ? "✓" : "+"}
              </span>

              {soldOut ? (
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-burgundy-deep/80 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-white">
                  Sold out
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-charm bg-white p-8 text-center text-[14px] text-burgundy/60">
          No charms in this theme yet. Try another one.
        </p>
      ) : null}

      {/* Sticky build tray */}
      <div
        className="z-30 border-t border-burgundy/10 bg-white/95 backdrop-blur"
        style={{ position: "fixed", left: 0, right: 0, bottom: 0 }}
      >
        <div className="mx-auto max-w-6xl px-5 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-burgundy/55">
                Your bracelet · {selectedProducts.length}{" "}
                {selectedProducts.length === 1 ? "charm" : "charms"}
              </p>
              <p className="mt-1 truncate text-[12px] text-burgundy/60">
                {selectedProducts.length === 0
                  ? "Tap the charms you love."
                  : selectedProducts.map((product) => product.name).join(" · ")}
              </p>
              {nextTier ? (
                <p className="mt-1 text-[11px] text-burgundy/50">
                  {nextTier.charms - selectedProducts.length} more for{" "}
                  {nextTier.title.toLowerCase()} — {nextTier.detail}
                </p>
              ) : selectedProducts.length > 0 ? (
                <p className="mt-1 text-[11px] text-burgundy/50">All rewards unlocked.</p>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <p className="text-[15px] font-medium text-burgundy">{formatPrice(subtotal)}</p>
              <button
                type="button"
                onClick={addAll}
                className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-burgundy-strong"
              >
                Add to bag
              </button>
              <Link
                href="/shop"
                className="hidden text-[12px] uppercase tracking-[0.16em] text-burgundy/55 underline decoration-burgundy/25 underline-offset-4 sm:inline"
              >
                Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function chipClass(active: boolean) {
  return cn(
    "rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
    active
      ? "bg-burgundy text-white shadow-chip"
      : "bg-white/80 text-burgundy/70 ring-1 ring-burgundy/10 hover:text-burgundy",
  );
}
