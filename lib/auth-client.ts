"use client";

import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Browser client. The base URL defaults to the current origin, so the same
 * build works locally and on Vercel.
 *
 * The extra user fields are declared here (not imported from the server file)
 * so the browser bundle never pulls in server-only code.
 */
export const authClient = createAuthClient({
  plugins: [
    adminClient(),
    inferAdditionalFields({
      user: {
        phone: { type: "string", required: false, input: true },
        addressLine1: { type: "string", required: false, input: true },
        addressLine2: { type: "string", required: false, input: true },
        city: { type: "string", required: false, input: true },
        country: { type: "string", required: false, input: true },
        postalCode: { type: "string", required: false, input: true },
      },
    }),
  ],
});
