import { isAdminEmail } from "@/lib/roles";

/**
 * Which account must confirm its email address before it can sign in.
 *
 * Only the admin does. Resend can deliver mail only to the shop owner's own
 * address until a sender domain is verified, so asking a customer to confirm
 * would lock them out of the account they just made.
 *
 * Set AUTH_REQUIRE_EMAIL_VERIFICATION="true" to ask every account instead.
 */
export function requiresEmailVerification(email: string | null | undefined): boolean {
  if (emailVerificationRequiredForAll) return true;
  return isAdminEmail(email);
}

/** Every new account must confirm its address; off unless the flag is set. */
export const emailVerificationRequiredForAll =
  process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === "true";
