"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { resetPasswordSchema, toFormErrors } from "@/lib/validation";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [values, setValues] = useState({ password: "", confirmPassword: "" });

  if (!token) {
    return (
      <div>
        <h2 className="font-display text-2xl leading-tight text-burgundy">This link is incomplete</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-burgundy/70">
          Open the link from your email again, or ask for a new one.
        </p>
        <Link
          href="/forgot-password"
          className={cn(buttonStyles({ variant: "primary", size: "sm" }), "mt-5")}
        >
          Send a new link
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = resetPasswordSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(toFormErrors(parsed.error));
      return;
    }

    setErrors({});
    setPending(true);
    setMessage(null);

    const { error } = await authClient.resetPassword({
      newPassword: parsed.data.password,
      token,
    });

    setPending(false);

    if (error) {
      setMessage(
        "This link has expired or was already used. Ask for a new one and try again.",
      );
      return;
    }

    router.push("/login?reset=1");
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div aria-live="polite" aria-atomic="true">
        {message ? (
          <p role="alert" className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
            {message}{" "}
            <Link href="/forgot-password" className="underline underline-offset-4">
              Get a new link
            </Link>
          </p>
        ) : null}
      </div>

      <div>
        <FieldLabel htmlFor="reset-password">New password</FieldLabel>
        <Input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          autoFocus
          placeholder="At least 8 characters"
          value={values.password}
          onChange={(event) => setValues((v) => ({ ...v, password: event.target.value }))}
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "reset-password-error" : undefined}
        />
        <FieldError id="reset-password-error">{errors.password}</FieldError>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="reset-confirm">Repeat password</FieldLabel>
        <Input
          id="reset-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="••••••••"
          value={values.confirmPassword}
          onChange={(event) => setValues((v) => ({ ...v, confirmPassword: event.target.value }))}
          invalid={Boolean(errors.confirmPassword)}
          aria-describedby={errors.confirmPassword ? "reset-confirm-error" : undefined}
        />
        <FieldError id="reset-confirm-error">{errors.confirmPassword}</FieldError>
      </div>

      <button
        type="submit"
        disabled={pending}
        className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6 w-full")}
      >
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
