"use client";

import { useCart } from "@/components/cart/cart-provider";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function CartButton({ className }: { className?: string }) {
  const { count, openCart, justAdded } = useCart();

  return (
    <button
      type="button"
      onClick={openCart}
      className={cn(
        buttonStyles({ variant: "ghost", size: "sm", className: "relative bg-white/60" }),
        justAdded ? "ring-2 ring-burgundy/30" : "",
        className,
      )}
      aria-label={count === 0 ? "Open your bag" : `Open your bag, ${count} items`}
    >
      Bag
      <span
        className={cn(
          "grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-semibold tabular-nums",
          count > 0 ? "bg-burgundy text-white" : "bg-burgundy/10 text-burgundy/60",
        )}
      >
        {count}
      </span>
    </button>
  );
}
