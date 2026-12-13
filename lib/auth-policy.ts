import { isAdminEmail } from "@/lib/roles";

/**
 * Which account must confirm its email address before it can sign in.
 *
 * Only the admin does. Resend can deliver mail only to the shop owner's own
 * address until a sender domain is verified, so asking a customer to confirm
 * would lock them out of the account they just made. Customers sign in as soon
 * as they sign up.
 */
export function requiresEmailVerification(email: string | null | undefined): boolean {
  return isAdminEmail(email);
}
