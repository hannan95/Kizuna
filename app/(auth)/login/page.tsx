import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";
import { safeNextPath } from "@/lib/validation";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

// Reads the session, so it must not be prerendered at build time.
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ next?: string; reset?: string; verified?: string }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();

  if (user) {
    redirect(safeNextPath(params.next, user.role === "admin" ? "/admin" : "/account"));
  }

  const next = safeNextPath(params.next, "/account");

  return (
    <>
      <h1 className="font-display text-3xl leading-tight text-burgundy">Welcome back</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-burgundy/65">
        Sign in to track your bracelet, your orders and your details.
      </p>

      {params.reset ? (
        <p className="mt-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
          Your password has been changed. Sign in with the new one.
        </p>
      ) : null}

      <div className="mt-6">
        <LoginForm next={next} />
      </div>
    </>
  );
}
