import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";

/** Shared shell for sign in, sign up, password reset and email verification. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-pink px-5 py-10">
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <Link href="/" aria-label="Kizuna home">
            <BrandLogo size="md" withTagline priority />
          </Link>
        </div>

        <div className="mt-7 rounded-charm bg-white p-6 shadow-soft ring-1 ring-white/60 sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center text-[12px] text-burgundy/55">
          <Link
            href="/"
            className="underline decoration-burgundy/20 underline-offset-4 transition-colors hover:text-burgundy"
          >
            ← Back to the site
          </Link>
        </p>
      </div>
    </main>
  );
}
