import Link from "next/link";
import type { ReactNode } from "react";

import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function AdminHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl leading-none text-burgundy sm:text-5xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-burgundy/60">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-charm bg-white shadow-soft ring-1 ring-white/60", className)}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  href,
}: {
  label: string;
  value: string;
  note?: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-burgundy/50">{label}</p>
      <p className="mt-2 font-display text-4xl leading-none text-burgundy">{value}</p>
      {note ? <p className="mt-2 text-[12px] text-burgundy/55">{note}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 transition-transform hover:-translate-y-1"
      >
        {body}
      </Link>
    );
  }

  return <div className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60">{body}</div>;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-display text-2xl text-burgundy">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-burgundy/60">
        {description}
      </p>
      {action ? (
        <Link
          href={action.href}
          className={buttonStyles({ variant: "primary", size: "sm", className: "mt-5" })}
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "good" | "warn" | "bad";
  children: ReactNode;
}) {
  const tones = {
    neutral: "bg-pink-soft text-burgundy/70",
    good: "bg-emerald-50 text-emerald-800",
    warn: "bg-amber-50 text-amber-800",
    bad: "bg-red-50 text-red-800",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em]",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-burgundy/10 px-5 py-4">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={buttonStyles({ variant: "ghost", size: "sm" })}>
          ← Previous
        </Link>
      ) : (
        <span className={buttonStyles({ variant: "ghost", size: "sm", className: "pointer-events-none opacity-40" })}>
          ← Previous
        </span>
      )}
      <p className="text-[12px] text-burgundy/55">
        Page {page} of {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={buttonStyles({ variant: "ghost", size: "sm" })}>
          Next →
        </Link>
      ) : (
        <span className={buttonStyles({ variant: "ghost", size: "sm", className: "pointer-events-none opacity-40" })}>
          Next →
        </span>
      )}
    </div>
  );
}
