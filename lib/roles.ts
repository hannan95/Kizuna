/**
 * Role helpers.
 *
 * ADMIN_EMAILS is a comma-separated bootstrap list: any account with one of
 * these addresses is treated as an admin, even if its stored role says
 * otherwise. This is how the first admin is created without a public endpoint.
 */

export type Role = "customer" | "admin";

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.trim().toLowerCase());
}

export function resolveRole(user: { email: string; role?: string | null }): Role {
  if (isAdminEmail(user.email)) return "admin";
  return user.role === "admin" ? "admin" : "customer";
}
