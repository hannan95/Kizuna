"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/gift-sets", label: "Gift sets" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/waitlist", label: "Waitlist" },
  { href: "/admin/analytics", label: "Analytics" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin sections" className="flex gap-1.5 overflow-x-auto lg:flex-col">
      {items.map((item) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors lg:rounded-xl",
              active
                ? "bg-burgundy text-white"
                : "text-burgundy/65 hover:bg-white hover:text-burgundy",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
