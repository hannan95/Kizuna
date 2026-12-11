import Image from "next/image";

import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

type BrandLogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
  priority?: boolean;
};

// The supplied wordmark is 387×120 (aspect ≈ 3.23:1).
const heights = {
  sm: "h-6",
  md: "h-8",
  lg: "h-11",
};

export function BrandLogo({
  className,
  size = "md",
  withTagline = false,
  priority = false,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex flex-col items-start", className)}>
      <Image
        src="/images/kizuna-wordmark.png"
        alt={brand.name}
        width={387}
        height={120}
        priority={priority}
        className={cn("w-auto", heights[size])}
      />
      {withTagline ? (
        <span className="mt-2 text-[9px] uppercase tracking-[0.3em] text-burgundy/50">
          Italian charm bracelets
        </span>
      ) : null}
    </span>
  );
}
