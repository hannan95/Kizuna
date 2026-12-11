import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { requireUser } from "@/lib/session";

import { ProfileForm } from "./profile-form";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ denied?: string }>;

export default async function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser("/account");
  const params = await searchParams;

  return (
    <div className="min-h-dvh bg-pink-soft">
      <header className="border-b border-burgundy/10 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link href="/" aria-label="Kizuna home">
            <BrandLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            {user.role === "admin" ? (
              <Link
                href="/admin"
                className="rounded-full bg-pink px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-burgundy"
              >
                Admin
              </Link>
            ) : null}
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
        <h1 className="font-display text-4xl leading-none text-burgundy sm:text-5xl">
          Hello, {user.name.split(/\s+/)[0]}
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-burgundy/65">
          Your details, ready for checkout when the store opens.
        </p>

        {params.denied === "admin" ? (
          <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-[13px] leading-snug text-burgundy-deep shadow-soft ring-1 ring-burgundy/10">
            That page is for admins only.
          </p>
        ) : null}

        <section className="mt-7 rounded-charm bg-white p-6 shadow-soft ring-1 ring-white/60 sm:p-8">
          <h2 className="font-display text-2xl text-burgundy">Your profile</h2>
          <p className="mt-1 text-[13px] text-burgundy/60">
            We use these details for shipping and order updates.
          </p>

          <div className="mt-6">
            <ProfileForm user={user} />
          </div>
        </section>

        <section className="mt-5 rounded-charm bg-white p-6 shadow-soft ring-1 ring-white/60 sm:p-8">
          <h2 className="font-display text-2xl text-burgundy">Orders</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-burgundy/60">
            Orders will appear here when the store opens. Nothing to show yet.
          </p>
        </section>
      </main>
    </div>
  );
}
