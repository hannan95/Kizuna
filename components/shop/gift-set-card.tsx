import Image from "next/image";

import { AddToCart } from "@/components/cart/add-to-cart";
import type { GiftSet } from "@/lib/catalogue";
import { formatPrice } from "@/lib/money";

export function GiftSetCard({ giftSet }: { giftSet: GiftSet }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-charm bg-white shadow-soft ring-1 ring-white/60">
      <div className="relative aspect-[5/4] overflow-hidden bg-pink-mist">
        {giftSet.imageUrl ? (
          <Image
            src={giftSet.imageUrl}
            alt={giftSet.name}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl leading-tight text-burgundy">{giftSet.name}</h3>
        {giftSet.description ? (
          <p className="mt-2 text-[13px] leading-relaxed text-burgundy/70">{giftSet.description}</p>
        ) : null}

        {giftSet.items.length > 0 ? (
          <ul className="mt-3 space-y-1 text-[12px] text-burgundy/60">
            {giftSet.items.map((item) => (
              <li key={item.productId}>
                {item.quantity > 1 ? `${item.quantity} × ` : ""}
                {item.name}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="text-[15px] font-medium text-burgundy">{formatPrice(giftSet.priceFils)}</p>
          <AddToCart
            size="sm"
            label="Add gift set"
            item={{
              id: `bundle-${giftSet.id}`,
              kind: "gift-set",
              slug: giftSet.slug,
              name: giftSet.name,
              priceFils: giftSet.priceFils,
              imageUrl: giftSet.imageUrl,
            }}
          />
        </div>
      </div>
    </article>
  );
}
