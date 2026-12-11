import Image from "next/image";
import Link from "next/link";

import { AddToCart } from "@/components/cart/add-to-cart";
import type { ShopProduct } from "@/lib/catalogue";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";

export function ProductCard({
  product,
  priority = false,
}: {
  product: ShopProduct;
  priority?: boolean;
}) {
  const soldOut = product.stock <= 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-charm bg-white shadow-soft ring-1 ring-white/60 transition-transform duration-500 ease-[var(--ease-charm)] hover:-translate-y-1.5">
      <Link
        href={`/shop/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-pink-mist"
        aria-label={`View ${product.name}`}
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.altText ?? product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-[900ms] ease-[var(--ease-charm)] group-hover:scale-[1.05]"
          />
        ) : null}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.compareAtFils && product.compareAtFils > product.priceFils ? (
            <span className="rounded-full bg-burgundy px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-white">
              Sale
            </span>
          ) : null}
          {product.isFeatured ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-burgundy">
              Favourite
            </span>
          ) : null}
        </div>

        {soldOut ? (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-burgundy-deep/80 px-3 py-1.5 text-center text-[10px] uppercase tracking-[0.18em] text-white">
            Sold out
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-burgundy/45">
          {product.categoryName ?? "Charm"}
        </p>
        <h3 className="mt-1 font-display text-xl leading-tight text-burgundy">
          <Link href={`/shop/${product.slug}`}>{product.name}</Link>
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-[14px] font-medium text-burgundy">{formatPrice(product.priceFils)}</p>
          {product.compareAtFils && product.compareAtFils > product.priceFils ? (
            <p className="text-[12px] text-burgundy/40 line-through">
              {formatPrice(product.compareAtFils)}
            </p>
          ) : null}
        </div>

        <div className="mt-auto pt-3">
          <AddToCart
            size="sm"
            variant={soldOut ? "ghost" : "primary"}
            disabled={soldOut}
            label={soldOut ? "Sold out" : "Add to bag"}
            className={cn("w-full", soldOut ? "opacity-60" : "")}
            item={{
              id: `product-${product.id}`,
              kind: "charm",
              slug: product.slug,
              name: product.name,
              priceFils: product.priceFils,
              imageUrl: product.imageUrl,
            }}
          />
        </div>
      </div>
    </article>
  );
}
