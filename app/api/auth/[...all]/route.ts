import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/** Better Auth API: sign up, sign in, reset, verify, session. */
export const { GET, POST } = toNextJsHandler(auth);
