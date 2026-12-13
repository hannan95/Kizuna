import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { emailVerificationRequiredForAll } from "@/lib/auth-policy";
import { getCurrentUser } from "@/lib/session";

import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

// Reads the session, so it must not be prerendered at build time.
export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/account");

  return (
    <>
      <h1 className="font-display text-3xl leading-tight text-burgundy">Create your account</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-burgundy/65">
        Save your bracelet designs, keep your details ready and see your orders in one place.
      </p>

      <div className="mt-6">
        <SignupForm requireEmailVerification={emailVerificationRequiredForAll} />
      </div>
    </>
  );
}
