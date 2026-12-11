import type { Metadata } from "next";

import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-display text-3xl leading-tight text-burgundy">Forgot your password?</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-burgundy/65">
        Type the email you signed up with and we will send a link to choose a new password.
      </p>

      <div className="mt-6">
        <ForgotPasswordForm />
      </div>
    </>
  );
}
