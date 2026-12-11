import type { Metadata } from "next";
import Link from "next/link";

import { signOutAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/admin-nav";
import { BrandLogo } from "@/components/brand-logo";
import { buttonStyles } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Kizuna admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  return (
    <div className="min-h-dvh bg-pink-soft lg:flex">
      <aside className="border-b border-burgundy/10 bg-white/70 backdrop-blur lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:flex-col lg:items-start lg:gap-5 lg:px-5 lg:py-6">
          <div className="flex items-center gap-2.5">
            <Link href="/admin" aria-label="Kizuna admin">
              <BrandLogo size="sm" />
            </Link>
            <span className="rounded-full bg-pink px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] text-burgundy">
              Admin
            </span>
          </div>

          <div className="hidden w-full lg:block">
            <AdminNav />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/" className="text-[11px] uppercase tracking-[0.14em] text-burgundy/60">
              Site
            </Link>
            <form action={signOutAction}>
              <button className={buttonStyles({ variant: "ghost", size: "sm" })}>Sign out</button>
            </form>
          </div>
        </div>

        <div className="overflow-x-auto border-t border-burgundy/10 px-4 py-2.5 lg:hidden">
          <AdminNav />
        </div>

        <div className="hidden px-5 pb-6 lg:mt-auto lg:block lg:pt-10">
          <p className="truncate text-[12px] text-burgundy/55">{user.email}</p>
          <div className="mt-2 flex flex-col gap-2">
            <Link
              href="/"
              className="text-[11px] uppercase tracking-[0.14em] text-burgundy/55 hover:text-burgundy"
            >
              View site
            </Link>
            <form action={signOutAction}>
              <button className={buttonStyles({ variant: "ghost", size: "sm", className: "w-full" })}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
