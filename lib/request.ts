import { headers } from "next/headers";

/**
 * Best-effort client IP for rate limiting.
 * On Vercel `x-forwarded-for` is set by the platform; the first entry is the
 * original client. Falls back to a stable bucket when nothing is available
 * (local dev), so the limiter still applies.
 */
export async function getClientIp(): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const candidate = forwarded?.split(",")[0]?.trim() || headerList.get("x-real-ip")?.trim();

  return candidate || "local";
}
