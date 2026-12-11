"use client";

import Link from "next/link";
import { useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { forgotPasswordSchema, toFormErrors } from "@/lib/validation";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = forgotPasswordSchema.safeParse({ email });

    if (!parsed.success) {
      setErrors(toFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setPending(true);
    setMessage(null);

    // Always shows the same confirmation, so the form cannot be used to check
    // which emails have an account.
    await authClient.requestPasswordReset({
      email: parsed.data.email,
      redirectTo: "/reset-password",
    });

    setPending(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div role="status" aria-live="polite">
        <h2 className="font-display text-2xl leading-tight text-burgundy">Check your inbox</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-burgundy/70">
          If an account exists for <strong className="font-medium text-burgundy">{email}</strong>,
          we sent a link to choose a new password. It works for one hour.
        </p>
        <Link href="/login" className={cn(buttonStyles({ variant: "ghost", size: "sm" }), "mt-6")}>
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div aria-live="polite" aria-atomic="true">
        {message ? (
          <p role="alert" className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
            {message}
          </p>
        ) : null}
      </div>

      <div>
        <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          autoFocus
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "forgot-email-error" : undefined}
        />
        <FieldError id="forgot-email-error">{errors.email}</FieldError>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6 w-full")}
      >
        {pending ? "Sending…" : "Send the reset link"}
      </button>

      <p className="mt-5 text-center text-[13px] text-burgundy/65">
        <Link
          href="/login"
          className="font-medium text-burgundy underline decoration-burgundy/30 underline-offset-4"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
