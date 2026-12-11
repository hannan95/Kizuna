import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCart } from "@/components/cart/add-to-cart";
import { ProductCard } from "@/components/shop/product-card";
import { ViewTracker } from "@/components/shop/view-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Sparkle } from "@/components/sparkle";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalogue";
import { isDatabaseConfigured } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;

  if (!isDatabaseConfigured()) {
    return { title: "Charm" };
  }

  try {
    const product = await getProductBySlug(slug);
    if (!product) return { title: "Charm not found" };

    return {
      title: product.name,
      description: product.description ?? `${product.name} — a Kizuna Italian charm.`,
      alternates: { canonical: `/shop/${product.slug}` },
      openGraph: {
        title: product.name,
        description: product.description ?? undefined,
        images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
      },
    };
  } catch {
    return { title: "Charm" };
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;

  if (!isDatabaseConfigured()) notFound();

  let product: Awaited<ReturnType<typeof getProductBySlug>> = null;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    console.error("[shop] product load failed", error);
    notFound();
  }

  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId ?? null, product.id);
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= product.lowStockThreshold;
  const gallery = [
    ...(product.imageUrl ? [{ id: "primary", url: product.imageUrl, alt: product.altText }] : []),
    ...product.gallery.map((image) => ({ id: image.id, url: image.url, alt: image.alt })),
  ];

  return (
    <div className="min-h-dvh bg-pink">
      <SiteHeader />
      <ViewTracker productId={product.id} />

      <main id="main" className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.16em] text-burgundy/50">
          <Link href="/shop" className="hover:text-burgundy">
            Shop
          </Link>
          {product.categorySlug ? (
            <>
              <span aria-hidden="true" className="px-2">
                /
              </span>
              <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-burgundy">
                {product.categoryName}
              </Link>
            </>
          ) : null}
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-charm bg-white shadow-soft ring-1 ring-white/60">
              {gallery[0] ? (
                <Image
                  src={gallery[0].url}
                  alt={gallery[0].alt ?? product.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              ) : null}
            </div>

            {gallery.length > 1 ? (
              <ul className="mt-3 grid grid-cols-4 gap-3">
                {gallery.slice(1, 5).map((image) => (
                  <li
                    key={image.id}
                    className="relative aspect-square overflow-hidden rounded-2xl bg-white ring-1 ring-white/60"
                  >
                    <Image
                      src={image.url}
                      alt={image.alt ?? product.name}
                      fill
                      sizes="15vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div>
            <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.28em] text-burgundy/55">
              <Sparkle className="h-3 w-3" />
              {product.categoryName ?? "Charm"} · {product.material}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] text-burgundy">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <p className="text-[22px] font-medium text-burgundy">{formatPrice(product.priceFils)}</p>
              {product.compareAtFils && product.compareAtFils > product.priceFils ? (
                <p className="text-[16px] text-burgundy/40 line-through">
                  {formatPrice(product.compareAtFils)}
                </p>
              ) : null}
            </div>

            {product.description ? (
              <p className="mt-4 text-[15px] leading-relaxed text-burgundy/75">{product.description}</p>
            ) : null}

            <p className="mt-4 text-[12px] font-medium uppercase tracking-[0.16em]">
              {soldOut ? (
                <span className="text-burgundy/50">Sold out — back soon</span>
              ) : lowStock ? (
                <span className="text-burgundy">Only {product.stock} left</span>
              ) : (
                <span className="text-burgundy/55">In stock, ready to ship</span>
              )}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <AddToCart
                size="lg"
                disabled={soldOut}
                label={soldOut ? "Sold out" : "Add to bag"}
                className="flex-1"
                item={{
                  id: `product-${product.id}`,
                  kind: "charm",
                  slug: product.slug,
                  name: product.name,
                  priceFils: product.priceFils,
                  imageUrl: product.imageUrl,
                }}
              />
              <Link
                href="/build"
                className="inline-flex flex-1 items-center justify-center rounded-full border border-burgundy/25 px-6 py-4 text-base text-burgundy transition-colors hover:border-burgundy/60 hover:bg-white/50"
              >
                Build a bracelet
              </Link>
            </div>

            <ul className="mt-6 space-y-2 text-[13px] text-burgundy/65">
              <li>Fits every Kizuna bracelet and starter chain.</li>
              <li>Hand-finished stainless steel, made to last.</li>
              <li>Delivery in the UAE, 3–5 working days.</li>
            </ul>

            {product.details ? (
              <details className="mt-6 rounded-2xl bg-white/80 px-5 py-4 ring-1 ring-white/60">
                <summary className="cursor-pointer text-[13px] font-medium uppercase tracking-[0.14em] text-burgundy">
                  Details &amp; care
                </summary>
                <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-burgundy/70">
                  {product.details}
                </p>
              </details>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-16">
            <h2 className="font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-none text-burgundy">
              Goes well with
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <SiteFooter />
    </div>
  );
}
