"use client";

import { useActionState } from "react";

import { sendLaunchAnnouncement, type LaunchEmailState } from "@/app/admin/waitlist/actions";
import { buttonStyles } from "@/components/ui/button";

const initialState: LaunchEmailState = { status: "idle" };

export function LaunchEmailForm({ pendingCount }: { pendingCount: number }) {
  const [state, formAction, pending] = useActionState(sendLaunchAnnouncement, initialState);

  return (
    <div>
      <form action={formAction} className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending || pendingCount === 0}
          className={buttonStyles({ variant: "primary", size: "sm" })}
        >
          {pending ? "Sending…" : `Send launch email (${pendingCount})`}
        </button>
        <p className="text-[12px] text-burgundy/55">
          Sends up to 50 at a time. People already emailed are skipped.
        </p>
      </form>

      {state.message ? (
        <p
          role="status"
          className={
            state.status === "error"
              ? "mt-3 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] text-burgundy-deep"
              : "mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900"
          }
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
