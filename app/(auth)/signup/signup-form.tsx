"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { signupSchema, toFormErrors } from "@/lib/validation";

type Errors = Record<string, string>;

export function SignupForm({
  requireEmailVerification,
}: {
  requireEmailVerification: boolean;
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  function update(field: keyof typeof values) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = signupSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(toFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setMessage(null);
    setPending(true);

    const { error } = await authClient.signUp.email({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      callbackURL: "/account",
    });

    setPending(false);

    if (error) {
      if (error.code === "USER_ALREADY_EXISTS" || error.status === 422) {
        setMessage("An account with this email already exists. Try signing in instead.");
        return;
      }

      if (error.status === 429) {
        setMessage("Too many attempts. Please wait a minute and try again.");
        return;
      }

      setMessage(error.message || "We could not create your account. Please try again.");
      return;
    }

    // Without the confirmation step, Better Auth signs the new account in
    // straight away, so go to the account page.
    if (!requireEmailVerification) {
      router.push("/account");
      router.refresh();
      return;
    }

    setDone(parsed.data.email);
    router.refresh();
  }

  if (done) {
    return (
      <div role="status" aria-live="polite" className="pop-in text-center">
        <span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink text-2xl">
          💌
        </span>
        <h2 className="mt-5 font-display text-2xl leading-tight text-burgundy">Confirm your email</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-burgundy/70">
          We sent a link to <strong className="font-medium text-burgundy">{done}</strong>. Open
          it within one hour to finish setting up your account.
        </p>
        <button
          type="button"
          onClick={async () => {
            setResent(false);
            await authClient.sendVerificationEmail({ email: done, callbackURL: "/account" });
            setResent(true);
          }}
          className={cn(buttonStyles({ variant: "ghost", size: "sm" }), "mt-5")}
        >
          {resent ? "Link sent again" : "Send the link again"}
        </button>
        <p className="mt-4 text-[12px] text-burgundy/55">
          Wrong address?{" "}
          <button
            type="button"
            onClick={() => setDone(null)}
            className="underline decoration-burgundy/25 underline-offset-4"
          >
            Change it
          </button>
        </p>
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
        <FieldLabel htmlFor="signup-name">Name</FieldLabel>
        <Input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          autoFocus
          placeholder="Sara Ahmed"
          value={values.name}
          onChange={update("name")}
          invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "signup-name-error" : undefined}
        />
        <FieldError id="signup-name-error">{errors.name}</FieldError>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="signup-email">Email</FieldLabel>
        <Input
          id="signup-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          value={values.email}
          onChange={update("email")}
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
        />
        <FieldError id="signup-email-error">{errors.email}</FieldError>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="signup-password">Password</FieldLabel>
        <Input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 8 characters"
          value={values.password}
          onChange={update("password")}
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "signup-password-error" : undefined}
        />
        <FieldError id="signup-password-error">{errors.password}</FieldError>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="signup-confirm">Repeat password</FieldLabel>
        <Input
          id="signup-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="••••••••"
          value={values.confirmPassword}
          onChange={update("confirmPassword")}
          invalid={Boolean(errors.confirmPassword)}
          aria-describedby={errors.confirmPassword ? "signup-confirm-error" : undefined}
        />
        <FieldError id="signup-confirm-error">{errors.confirmPassword}</FieldError>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6 w-full")}
      >
        {pending ? "Creating your account…" : "Create account"}
      </button>

      <p className="mt-5 text-center text-[13px] text-burgundy/65">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-burgundy underline decoration-burgundy/30 underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
