"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

import { waitlist } from "@/db/schema";
import {
  DatabaseNotConfiguredError,
  getDb,
  isDatabaseConfigured,
} from "@/lib/db";
import { sendWelcomeEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import {
  toFieldErrors,
  waitlistFormSchema,
  type WaitlistFieldErrors,
} from "@/lib/validation";

export type WaitlistState = {
  status: "idle" | "success" | "duplicate" | "rate-limited" | "error";
  message?: string;
  fieldErrors?: WaitlistFieldErrors;
};

export async function joinWaitlist(
  _previous: WaitlistState,
  formData: FormData,
): Promise<WaitlistState> {
  // Honeypot. Pretend success so bots do not learn it is a trap.
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return { status: "success", message: "You're on the list." };
  }

  const parsed = waitlistFormSchema.safeParse({
    email: formData.get("email") ?? "",
    name: formData.get("name") ?? "",
    instagram: formData.get("instagram") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const ip = await getClientIp();
  const limit = rateLimit(`waitlist:${ip}`, 5, 10 * 60 * 1000);

  if (!limit.ok) {
    return {
      status: "rate-limited",
      message: "That's a lot of tries — please wait a few minutes and try again.",
    };
  }

  if (!isDatabaseConfigured()) {
    console.error("[waitlist] DATABASE_URL is missing, cannot save signup.");
    return {
      status: "error",
      message: "The waitlist isn't connected yet. Please try again shortly.",
    };
  }

  try {
    const db = getDb();

    const inserted = await db
      .insert(waitlist)
      .values({
        email: parsed.data.email,
        name: parsed.data.name ?? null,
        instagram: parsed.data.instagram ?? null,
      })
      .onConflictDoNothing({ target: waitlist.email })
      .returning({ id: waitlist.id });

    if (inserted.length === 0) {
      return {
        status: "duplicate",
        message: "You're already on the list — we'll be in touch.",
      };
    }

    const signupId = inserted[0].id;

    // Runs after the response is sent; a mail failure never fails the signup.
    after(async () => {
      const sent = await sendWelcomeEmail({
        to: parsed.data.email,
        name: parsed.data.name,
      });

      if (!sent) return;

      try {
        await getDb()
          .update(waitlist)
          .set({ emailSentAt: new Date() })
          .where(eq(waitlist.id, signupId));
      } catch (error) {
        console.error("[waitlist] could not record email_sent_at", error);
      }
    });

    revalidatePath("/admin");

    return { status: "success", message: "You're on the list 💌" };
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return {
        status: "error",
        message: "The waitlist isn't connected yet. Please try again shortly.",
      };
    }

    console.error("[waitlist] insert failed", error);
    return {
      status: "error",
      message: "Something went wrong on our side. Please try again in a moment.",
    };
  }
}
