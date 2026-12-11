import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast, optimistic gate for /admin.
 *
 * It only checks that a signed session cookie exists: no database call runs in
 * middleware. The real role check happens on the server in every admin page,
 * server action and route handler (see lib/session.ts).
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = getSessionCookie(request);

  if (token) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);

  const response = NextResponse.redirect(loginUrl);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
