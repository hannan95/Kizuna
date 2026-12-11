import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { brand } from "@/config/brand";
import * as authSchema from "@/db/auth-schema";
import { waitlist } from "@/db/schema";
import { getDb } from "@/lib/db";
import { sendPasswordResetEmail, sendVerificationEmail } from "@/lib/email";
import { isAdminEmail } from "@/lib/roles";

const siteUrl = process.env.BETTER_AUTH_URL ?? brand.siteUrl;

/**
 * Better Auth server instance.
 *
 * - Drizzle adapter on the same Neon connection as the waitlist.
 * - Email + password with a required verified email.
 * - The admin plugin supplies roles and account banning; "admin" is the only
 *   privileged role and ADMIN_EMAILS bootstraps the first admin account.
 * - nextCookies() must stay last so server actions can set session cookies.
 */
function createAuth() {
  return betterAuth({
    appName: brand.name,
    baseURL: siteUrl,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [siteUrl, "http://127.0.0.1:3000", "http://localhost:3000"],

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
      requireEmailVerification: true,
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
        await sendVerificationEmail({ to: user.email, name: user.name, url });
      },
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
