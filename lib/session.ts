import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getAuth } from "@/lib/auth";
import { resolveRole, type Role } from "@/lib/roles";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  country?: string | null;
  postalCode?: string | null;
  role: Role;
};

function toSessionUser(user: Record<string, unknown>): SessionUser {
  const email = String(user.email ?? "");

  return {
    id: String(user.id ?? ""),
    name: String(user.name ?? ""),
    email,
    emailVerified: Boolean(user.emailVerified),
    image: (user.image as string | null | undefined) ?? null,
    phone: (user.phone as string | null | undefined) ?? null,
    addressLine1: (user.addressLine1 as string | null | undefined) ?? null,
    addressLine2: (user.addressLine2 as string | null | undefined) ?? null,
    city: (user.city as string | null | undefined) ?? null,
    country: (user.country as string | null | undefined) ?? null,
    postalCode: (user.postalCode as string | null | undefined) ?? null,
    role: resolveRole({ email, role: (user.role as string | null | undefined) ?? null }),
  };
}

/** One session lookup per request, shared by every component. */
export const getSession = cache(async () => {
  return getAuth().api.getSession({ headers: await headers() });
});

/** Current user, or null. Role is resolved with ADMIN_EMAILS included. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await getSession();
  if (!session?.user) return null;
  return toSessionUser(session.user as unknown as Record<string, unknown>);
});

export async function requireUser(nextPath = "/account"): Promise<SessionUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}

export async function requireAdmin(nextPath = "/admin"): Promise<SessionUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (user.role !== "admin") {
    redirect("/account?denied=admin");
  }

  return user;
}

export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "admin";
}
