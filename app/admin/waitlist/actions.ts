"use server";

import { asc, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { waitlist } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { sendLaunchEmail } from "@/lib/email";

export type LaunchEmailState = {
  status: "idle" | "success" | "partial" | "empty" | "error";
  message?: string;
  sent?: number;
  failed?: number;
};

const BATCH_SIZE = 50;

/**
 * Sends the launch announcement to waitlist members who have not had it yet.
 * A failed send is not marked, so it can be retried after the Resend domain
 * is verified.
 */
export async function sendLaunchAnnouncement(
  _previous: LaunchEmailState,
  _formData: FormData,
): Promise<LaunchEmailState> {
  await requireAdmin("/admin/waitlist");

  if (!isDatabaseConfigured()) {
    return { status: "error", message: "The database is not connected." };
  }

  try {
    const db = getDb();
    const pending = await db
      .select({ id: waitlist.id, email: waitlist.email, name: waitlist.name })
      .from(waitlist)
      .where(isNull(waitlist.launchEmailAt))
      .orderBy(asc(waitlist.createdAt))
      .limit(BATCH_SIZE);

    if (pending.length === 0) {
      return { status: "empty", message: "Everyone on the list has had the launch email." };
    }

    let sent = 0;
    let failed = 0;

    for (const person of pending) {
      const ok = await sendLaunchEmail({ to: person.email, name: person.name });

      if (ok) {
        await db
          .update(waitlist)
          .set({ launchEmailAt: new Date() })
          .where(eq(waitlist.id, person.id));
        sent += 1;
      } else {
        failed += 1;
      }
    }

    revalidatePath("/admin/waitlist");
    revalidatePath("/admin");

    if (sent === 0) {
      return {
        status: "error",
        message:
          "No emails could be sent. Resend only delivers to your own account address until a domain is verified.",
        sent,
        failed,
      };
    }

    return {
      status: failed > 0 ? "partial" : "success",
      message:
        failed > 0
          ? `Sent ${sent}; ${failed} could not be delivered. Retry after checking Resend.`
          : `Sent to ${sent} ${sent === 1 ? "person" : "people"}.`,
      sent,
      failed,
    };
  } catch (error) {
    console.error("[admin] launch email failed", error);
    return { status: "error", message: "The launch email run failed. Check the server log." };
  }
}
