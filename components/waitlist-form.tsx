"use client";

import { useActionState, useId, useState } from "react";

import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import { Sparkle } from "@/components/sparkle";
import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import {
  toFieldErrors,
  waitlistFormSchema,
  type WaitlistFieldErrors,
} from "@/lib/validation";

const initialState: WaitlistState = { status: "idle" };

export function WaitlistForm() {
  const [state, formAction, pending] = useActionState(joinWaitlist, initialState);
  const [clientErrors, setClientErrors] = useState<WaitlistFieldErrors>({});
  const [dismissed, setDismissed] = useState(false);
  // Controlled so a failed submit (React resets the form after an action)
  // does not wipe what the visitor typed.
  const [values, setValues] = useState({ email: "", name: "", instagram: "" });
  const baseId = useId();

  function update(field: keyof typeof values) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));
  }

  const errors: WaitlistFieldErrors = { ...state.fieldErrors, ...clientErrors };
  const finished =
    (state.status === "success" || state.status === "duplicate") && !dismissed;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const parsed = waitlistFormSchema.safeParse({
      email: data.get("email") ?? "",
      name: data.get("name") ?? "",
      instagram: data.get("instagram") ?? "",
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(toFieldErrors(parsed.error));
      return;
    }

    setClientErrors({});
  }

  if (finished) {
    const isDuplicate = state.status === "duplicate";

    return (
      <div
        role="status"
        aria-live="polite"
        className="pop-in overflow-hidden rounded-charm bg-white p-7 text-center shadow-soft sm:p-9"
      >
        <span
          aria-hidden="true"
          className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink text-2xl"
        >
          {isDuplicate ? "🌸" : "💌"}
        </span>
        <h2 className="mt-5 font-display text-3xl leading-tight text-burgundy">
          {isDuplicate ? "You're already on the list" : "You're on the list 💌"}
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-burgundy/75">
          {isDuplicate
            ? "That email is already signed up — nothing else to do. We'll email you the moment the doors open."
            : "Keep an eye on your inbox: we'll send your launch access and a code for your first order."}
        </p>
        <div className="mt-6 flex flex-col items-center gap-3">
          <a
            href={brand.instagramUrl}
            className={buttonStyles({ variant: "primary", size: "md" })}
            target="_blank"
            rel="noreferrer noopener"
          >
            Follow {brand.instagramHandle}
          </a>
          {isDuplicate ? (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="text-[12px] uppercase tracking-[0.2em] text-burgundy/60 underline decoration-burgundy/25 underline-offset-4 transition-colors hover:text-burgundy"
            >
              Use a different email
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-charm bg-white/95 p-5 shadow-soft ring-1 ring-white/60 backdrop-blur sm:p-7">
      <form action={formAction} onSubmit={handleSubmit} noValidate className="relative">
        {/* Honeypot: hidden from people, tempting to bots */}
        <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor={`${baseId}-website`}>Website</label>
          <input
            id={`${baseId}-website`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div aria-live="polite" aria-atomic="true">
          {state.status === "error" && state.message ? (
            <p
              role="alert"
              className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep"
            >
              {state.message}
            </p>
          ) : null}
          {state.status === "rate-limited" && state.message ? (
            <p
              role="alert"
              className="mb-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep"
            >
              {state.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FieldLabel htmlFor={`${baseId}-email`}>Email</FieldLabel>
            <Input
              id={`${baseId}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={values.email}
              onChange={update("email")}
              invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
            />
            <FieldError id={`${baseId}-email-error`}>{errors.email}</FieldError>
          </div>

          <div>
            <FieldLabel htmlFor={`${baseId}-name`} optional>
              First name
            </FieldLabel>
            <Input
              id={`${baseId}-name`}
              name="name"
              type="text"
              autoComplete="given-name"
              placeholder="Sara"
              value={values.name}
              onChange={update("name")}
              invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${baseId}-name-error` : undefined}
            />
            <FieldError id={`${baseId}-name-error`}>{errors.name}</FieldError>
          </div>

          <div>
            <FieldLabel htmlFor={`${baseId}-instagram`} optional>
              Instagram
            </FieldLabel>
            <Input
              id={`${baseId}-instagram`}
              name="instagram"
              type="text"
              autoComplete="off"
              placeholder="@yourhandle"
              value={values.instagram}
              onChange={update("instagram")}
              invalid={Boolean(errors.instagram)}
              aria-describedby={errors.instagram ? `${baseId}-instagram-error` : undefined}
            />
            <FieldError id={`${baseId}-instagram-error`}>{errors.instagram}</FieldError>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className={cn(buttonStyles({ variant: "primary", size: "lg" }), "mt-5 w-full")}
        >
          {pending ? (
            <>
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
              Joining…
            </>
          ) : (
            <>
              Join the waitlist
              <Sparkle className="h-3.5 w-3.5 text-pink" />
            </>
          )}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-burgundy/55">
          No spam, ever. Just the launch — and one email to say hello.
        </p>
      </form>
    </div>
  );
}
