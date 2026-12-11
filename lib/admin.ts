import { requireAdmin as requireAdminSession } from "@/lib/session";

export { requireAdmin } from "@/lib/session";

/**
 * Route-handler guard: returns a 401 response instead of redirecting.
 * Every admin API route must call this before it touches data.
 */
export async function assertAdminApi(): Promise<Response | null> {
  const { getCurrentUser } = await import("@/lib/session");
  const user = await getCurrentUser();

  if (user?.role === "admin") return null;

  return new Response("Unauthorized", {
    status: 401,
    headers: { "WWW-Authenticate": "Cookie", "Cache-Control": "no-store" },
  });
}

/** Kept so existing imports keep working; the session guard is the real check. */
export async function hasAdminSession(): Promise<boolean> {
  const { getCurrentUser } = await import("@/lib/session");
  const user = await getCurrentUser();
  return user?.role === "admin";
}

export { requireAdminSession };
