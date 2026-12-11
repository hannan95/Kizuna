"use client";

import { buttonStyles } from "@/components/ui/button";
import { useCart, type CartItem } from "@/components/cart/cart-provider";
import { cn } from "@/lib/cn";

type AddToCartProps = {
  item: Omit<CartItem, "qty">;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  disabled?: boolean;
};

export function AddToCart({
  item,
  label = "Add to bag",
  size = "md",
  variant = "primary",
  className,
  disabled,
}: AddToCartProps) {
  const { add } = useCart();

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => add(item)}
      className={cn(buttonStyles({ variant, size }), className)}
    >
      {label}
    </button>
  );
}
