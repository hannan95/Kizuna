"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { buttonStyles } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";

type State = "checking" | "ok" | "failed" | "missing";

export function VerifyEmailPanel({ token }: { token: string }) {
  const [state, setState] = useState<State>(token ? "checking" : "missing");
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;

    let active = true;

    authClient
      .verifyEmail({ query: { token } })
      .then(({ error }) => {
        if (active) setState(error ? "failed" : "ok");
      })
      .catch(() => {
        if (active) setState("failed");
      });

    return () => {
      active = false;
    };
  }, [token]);

  if (state === "checking") {
    return (
      <div role="status" aria-live="polite" className="text-center">
        <span
          aria-hidden="true"
          className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-burgundy/20 border-t-burgundy"
        />
        <p className="mt-4 text-[13px] text-burgundy/70">Confirming your email…</p>
      </div>
    );
  }

  if (state === "ok") {
    return (
      <div role="status" aria-live="polite" className="text-center">
        <span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink text-2xl">
          ✓
        </span>
        <h2 className="mt-5 font-display text-2xl leading-tight text-burgundy">Email confirmed</h2>
        <p className="mt-3 text-[13px] leading-relaxed text-burgundy/70">
          Your account is ready. Welcome to Kizuna.
        </p>
        <Link
          href="/account"
          className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6")}
        >
          Go to my account
        </Link>
      </div>
    );
  }

  return (
    <div role="alert" className="text-center">
      <h2 className="font-display text-2xl leading-tight text-burgundy">
        {state === "missing" ? "This link is incomplete" : "This link has expired"}
      </h2>
      <p className="mt-3 text-[13px] leading-relaxed text-burgundy/70">
        Sign in and ask for a new confirmation link, or create the account again.
      </p>
      <Link href="/login" className={cn(buttonStyles({ variant: "primary", size: "sm" }), "mt-6")}>
        Go to sign in
      </Link>
    </div>
  );
}
