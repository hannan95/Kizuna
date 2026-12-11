"use client";

import Image from "next/image";

import { useCart } from "@/components/cart/cart-provider";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { REWARD_TIERS } from "@/lib/rewards";

export function CartDrawer() {
  const { items, isOpen, closeCart, remove, setQty, subtotalFils, charmCount, count } = useCart();
  const nextTier = REWARD_TIERS.find((tier) => tier.charms > charmCount) ?? null;
  const unlocked = REWARD_TIERS.filter((tier) => tier.charms <= charmCount);
  const progress = nextTier
    ? Math.min(100, Math.round((charmCount / nextTier.charms) * 100))
    : 100;

  return (
    <div
      aria-hidden={!isOpen}
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-300",
        isOpen ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <button
        type="button"
        aria-label="Close the bag"
        onClick={closeCart}
        className="absolute inset-0 bg-burgundy-deep/35 backdrop-blur-[2px]"
        tabIndex={isOpen ? 0 : -1}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-pink-mist shadow-[0_30px_80px_-20px_rgba(75,3,23,0.5)] transition-transform duration-400 ease-[var(--ease-charm)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-burgundy/10 px-5 py-4">
          <div>
            <h2 className="font-display text-2xl leading-none text-burgundy">Your bag</h2>
            <p className="mt-1 text-[12px] text-burgundy/55">
              {count === 0 ? "Nothing picked yet" : `${count} ${count === 1 ? "piece" : "pieces"}`}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className={buttonStyles({ variant: "ghost", size: "sm", className: "bg-white/70" })}
          >
            Close
          </button>
        </header>

        <div className="border-b border-burgundy/10 bg-white/70 px-5 py-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-burgundy/60">
              Charm rewards
            </p>
            <p className="text-[12px] text-burgundy/70">
              {charmCount} {charmCount === 1 ? "charm" : "charms"}
            </p>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-burgundy/10">
            <div
              className="h-full rounded-full bg-burgundy transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-[12px] leading-relaxed text-burgundy/70">
            {nextTier
              ? `${nextTier.charms - charmCount} more ${nextTier.charms - charmCount === 1 ? "charm" : "charms"} for ${nextTier.title.toLowerCase()} — ${nextTier.detail}`
              : "Every reward is unlocked. Well collected."}
          </p>

          <ul className="mt-3 flex flex-wrap gap-1.5">
            {REWARD_TIERS.map((tier) => {
              const isUnlocked = unlocked.some((entry) => entry.charms === tier.charms);
              return (
                <li
                  key={tier.charms}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em]",
                    isUnlocked
                      ? "bg-burgundy text-white"
                      : "bg-white text-burgundy/55 ring-1 ring-burgundy/10",
                  )}
                  title={tier.detail}
                >
                  {tier.charms} · {tier.title}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <span aria-hidden="true" className="text-3xl">
                  ✨
                </span>
                <p className="mt-3 font-display text-2xl text-burgundy">Your bag is empty</p>
                <p className="mx-auto mt-2 max-w-[16rem] text-[13px] leading-relaxed text-burgundy/60">
                  Add a charm from the shop, or build a bracelet from scratch.
                </p>
                <button
                  type="button"
                  onClick={closeCart}
                  className={buttonStyles({ variant: "primary", size: "sm", className: "mt-5" })}
                >
                  Keep looking
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 rounded-2xl bg-white p-3 shadow-soft ring-1 ring-white/60"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-pink-soft">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-medium leading-tight text-burgundy">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-burgundy/45">
                          {item.kind === "charm" ? "Charm" : "Gift set"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[11px] text-burgundy/45 underline decoration-burgundy/20 underline-offset-2 hover:text-burgundy"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full ring-1 ring-burgundy/15">
                        <button
                          type="button"
                          onClick={() => setQty(item.id, item.qty - 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-burgundy hover:bg-pink-soft"
                          aria-label={`One fewer ${item.name}`}
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-[13px] tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(item.id, item.qty + 1)}
                          className="grid h-7 w-7 place-items-center rounded-full text-burgundy hover:bg-pink-soft"
                          aria-label={`One more ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                      <p className="text-[13px] font-medium text-burgundy">
                        {formatPrice(item.priceFils * item.qty)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-burgundy/10 bg-white px-5 py-4">
          <div className="flex items-center justify-between text-[14px] font-medium text-burgundy">
            <span>Subtotal</span>
            <span>{formatPrice(subtotalFils)}</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-burgundy/50">
            Shipping and taxes are added at checkout.
          </p>
          <button
            type="button"
            disabled
            className={buttonStyles({
              variant: "primary",
              size: "md",
              className: "mt-3 w-full cursor-not-allowed opacity-60",
            })}
          >
            Checkout — coming soon
          </button>
          <p className="mt-2 text-center text-[11px] text-burgundy/45">
            You can save your bag and check out when the store opens.
          </p>
        </footer>
      </aside>
    </div>
  );
}
