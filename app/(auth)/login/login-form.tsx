"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { authLoginSchema, toFormErrors } from "@/lib/validation";

type Errors = Record<string, string>;

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [values, setValues] = useState({ email: "", password: "" });

  async function resend(email: string) {
    setResent(false);
    await authClient.sendVerificationEmail({ email, callbackURL: "/account" });
    setResent(true);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = authLoginSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(toFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setMessage(null);
    setUnverified(null);
    setPending(true);

    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      callbackURL: next,
    });

    if (error) {
      setPending(false);

      if (error.code === "EMAIL_NOT_VERIFIED" || error.status === 403) {
        setUnverified(parsed.data.email);
        setMessage("Confirm your email address first — check your inbox for the link.");
        return;
      }

      if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) {
        setMessage("That email and password do not match. Please try again.");
        return;
      }

      if (error.status === 429) {
        setMessage("Too many attempts. Please wait a minute and try again.");
        return;
      }

      setMessage(error.message || "We could not sign you in. Please try again.");
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div aria-live="polite" aria-atomic="true">
        {message ? (
          <p
            role="alert"
            className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep"
          >
            {message}
            {unverified ? (
              <button
                type="button"
                onClick={() => resend(unverified)}
                className="mt-2 block text-[12px] font-medium underline decoration-burgundy/30 underline-offset-4"
              >
                {resent ? "Verification email sent again." : "Send the link again"}
              </button>
            ) : null}
          </p>
        ) : null}
      </div>

      <div>
        <FieldLabel htmlFor="login-email">Email</FieldLabel>
        <Input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          autoFocus
          placeholder="you@example.com"
          value={values.email}
          onChange={(event) => setValues((v) => ({ ...v, email: event.target.value }))}
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
        />
        <FieldError id="login-email-error">{errors.email}</FieldError>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel htmlFor="login-password">Password</FieldLabel>
          <Link
            href="/forgot-password"
            className="mb-1.5 text-[12px] text-burgundy/60 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy"
          >
            Forgot?
          </Link>
        </div>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          value={values.password}
          onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "login-password-error" : undefined}
        />
        <FieldError id="login-password-error">{errors.password}</FieldError>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6 w-full")}
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="mt-5 text-center text-[13px] text-burgundy/65">
        New to Kizuna?{" "}
        <Link
          href={next === "/account" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`}
          className="font-medium text-burgundy underline decoration-burgundy/30 underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
