import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { brand } from "@/config/brand";
import { emailVerificationRequiredForAll, requiresEmailVerification } from "@/lib/auth-policy";
import * as authSchema from "@/db/auth-schema";
import { waitlist } from "@/db/schema";
import { getDb } from "@/lib/db";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/email";
import { isAdminEmail } from "@/lib/roles";

const siteUrl = process.env.BETTER_AUTH_URL ?? brand.siteUrl;

/**
 * Addresses the site is allowed to sign people in from.
 *
 * Better Auth answers "Invalid origin" when the browser's Origin header is not
 * the base URL. Vercel gives every deployment its own address
 * (VERCEL_URL), so those must be trusted too or sign-up fails in production.
 */
function trustedOrigins(): string[] {
  const candidates = [
    siteUrl,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ];

  const origins = new Set<string>();

  for (const value of candidates) {
    if (!value) continue;

    const withScheme = /^https?:\/\//.test(value) ? value : `https://${value}`;

    try {
      origins.add(new URL(withScheme).origin);
    } catch {
      console.warn(`[auth] ignoring an unreadable site address: ${value}`);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    origins.add("http://127.0.0.1:3000");
    origins.add("http://localhost:3000");
  }

  return [...origins];
}

/**
 * Better Auth server instance.
 *
 * - Drizzle adapter on the same Neon connection as the waitlist.
 * - Email + password. Only the admin must confirm its address; see
 *   lib/auth-policy.ts. Customers sign in straight after sign-up.
 * - The admin plugin supplies roles and account banning; "admin" is the only
 *   privileged role and ADMIN_EMAILS bootstraps the first admin account.
 * - nextCookies() must stay last so server actions can set session cookies.
 */
function createAuth() {
  return betterAuth({
    appName: brand.name,
    baseURL: siteUrl,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins(),

    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: authSchema,
    }),

    user: {
      additionalFields: {
        phone: { type: "string", required: false, input: true },
        addressLine1: { type: "string", required: false, input: true },
        addressLine2: { type: "string", required: false, input: true },
        city: { type: "string", required: false, input: true },
        country: { type: "string", required: false, input: true },
        postalCode: { type: "string", required: false, input: true },
      },
    },

    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      // Never block sign-in here: the rule is per address (admin only), so it
      // is enforced in the hooks below instead.
      requireEmailVerification: false,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, url }) => {
        await sendPasswordResetEmail({ to: user.email, name: user.name, url });
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        // Only the admin gets a link. A customer address cannot receive mail
        // until a sender domain is verified in Resend.
        if (!requiresEmailVerification(user.email)) {
          console.info(`[email] no confirmation link needed for ${user.email}`);
          return;
        }

        await sendVerificationEmail({ to: user.email, name: user.name, url });
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-in/email") return;

        const email = typeof ctx.body?.email === "string" ? ctx.body.email : null;
        if (!email || !requiresEmailVerification(email)) return;

        const [account] = await getDb()
          .select({ emailVerified: authSchema.user.emailVerified })
          .from(authSchema.user)
          .where(eq(authSchema.user.email, email.trim().toLowerCase()))
          .limit(1);

        if (account && !account.emailVerified) {
          throw new APIError("FORBIDDEN", {
            code: "EMAIL_NOT_VERIFIED",
            message: "Confirm your email address before you sign in.",
          });
        }
      }),
    },

    rateLimit: {
      enabled: true,
      window: 60,
      max: 20,
    },

    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => ({
            data: {
              ...newUser,
              role: isAdminEmail(newUser.email) ? "admin" : "customer",
            },
          }),
          // Link an existing waitlist signup to the new account by email.
          after: async (newUser) => {
            if (requiresEmailVerification(newUser.email)) {
              console.info(`[auth] admin account ${newUser.email} still needs email confirmation`);
            }

            try {
              await getDb()
                .update(waitlist)
                .set({ userId: newUser.id })
                .where(eq(waitlist.email, newUser.email.trim().toLowerCase()));
            } catch (error) {
              console.error("[auth] could not link the waitlist signup", error);
            }
          },
        },
      },
    },

    plugins: [
      admin({
        defaultRole: "customer",
        adminRoles: ["admin"],
      }),
      nextCookies(),
    ],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

let authInstance: AuthInstance | null = null;

/**
 * Builds the Better Auth instance on first use.
 *
 * The Drizzle adapter needs DATABASE_URL, so the instance must not be created
 * while a module is imported. Next.js imports every route during `next build`
 * to collect page data, and that step has no database configured.
 */
export function getAuth(): AuthInstance {
  if (!authInstance) {
    authInstance = createAuth();
  }

  return authInstance;
}

export type Auth = AuthInstance;
