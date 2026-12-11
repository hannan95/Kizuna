import { z } from "zod";

/**
 * Shared between the client form and the server action so both sides apply
 * exactly the same rules (see components/waitlist-form.tsx and
 * app/actions/waitlist.ts).
 */
export const waitlistFormSchema = z.object({
  email: z
    .string({ required_error: "Please enter your email address." })
    .trim()
    .min(1, "Please enter your email address.")
    .max(320, "That email is too long.")
    .email("That email doesn't look right — check for a typo.")
    .transform((value) => value.toLowerCase()),

  name: z
    .string()
    .trim()
    .max(120, "Please keep your name under 120 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),

  instagram: z
    .string()
    .trim()
    .max(80, "That handle is too long.")
    .optional()
    .transform((value) => {
      if (!value) return undefined;
      const handle = value.replace(/^@+/, "").replace(/\s+/g, "");
      return handle.length > 0 ? handle : undefined;
    })
    .refine(
      (handle) => handle === undefined || /^[a-zA-Z0-9._]{1,30}$/.test(handle),
      "Use a valid Instagram handle, for example @kizuna.charms",
    ),
});

export type WaitlistFormInput = z.infer<typeof waitlistFormSchema>;

export type WaitlistFieldErrors = Partial<Record<keyof WaitlistFormInput | "form", string>>;

const FIELD_NAMES = ["email", "name", "instagram"] as const;

/** Collapses Zod issues into one message per field for inline display. */
export function toFieldErrors(error: z.ZodError): WaitlistFieldErrors {
  const errors: WaitlistFieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && (FIELD_NAMES as readonly string[]).includes(key)) {
      const field = key as (typeof FIELD_NAMES)[number];
      errors[field] ??= issue.message;
    }
  }

  return errors;
}

// --- Accounts -------------------------------------------------------------

const accountEmail = z
  .string({ required_error: "Please enter your email address." })
  .trim()
  .min(1, "Please enter your email address.")
  .max(320, "That email is too long.")
  .email("That email doesn't look right — check for a typo.")
  .transform((value) => value.toLowerCase());

const accountPassword = z
  .string({ required_error: "Please choose a password." })
  .min(8, "Use at least 8 characters.")
  .max(128, "Please keep your password under 128 characters.");

export const signupSchema = z
  .object({
    name: z
      .string({ required_error: "Please enter your name." })
      .trim()
      .min(2, "Please enter your name.")
      .max(80, "Please keep your name under 80 characters."),
    email: accountEmail,
    password: accountPassword,
    confirmPassword: z.string().min(1, "Please repeat your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords do not match.",
  });

export const authLoginSchema = z.object({
  email: accountEmail,
  password: z.string().min(1, "Please enter your password.").max(128),
});

export const forgotPasswordSchema = z.object({ email: accountEmail });

export const resetPasswordSchema = z
  .object({
    password: accountPassword,
    confirmPassword: z.string().min(1, "Please repeat your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords do not match.",
  });

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

export const profileSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name." })
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Please keep your name under 80 characters."),
  phone: z
    .string()
    .trim()
    .max(30, "That phone number is too long.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
    .refine(
      (value) => value === undefined || /^[0-9+()\-\s]{6,30}$/.test(value),
      "Use digits, spaces, + ( ) or - only.",
    ),
  addressLine1: optionalText(120, "Please keep this line under 120 characters."),
  addressLine2: optionalText(120, "Please keep this line under 120 characters."),
  city: optionalText(80, "Please keep the city under 80 characters."),
  country: optionalText(80, "Please keep the country under 80 characters."),
  postalCode: optionalText(20, "Please keep the postal code under 20 characters."),
});

// --- Catalogue ------------------------------------------------------------

const optionalLongText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null));

const imagePath = z
  .string()
  .trim()
  .max(2048, "That image address is too long.")
  .refine(
    (value) => value === "" || /^(https?:\/\/|\/)/.test(value),
    "Use an image address that starts with https:// or /.",
  )
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

export const productStatusFilter = ["all", "active", "archived", "low"] as const;

export const productInputSchema = z.object({
  name: z
    .string({ required_error: "Give the charm a name." })
    .trim()
    .min(2, "Give the charm a name.")
    .max(120, "Keep the name under 120 characters."),
  slug: z
    .string({ required_error: "Add a web address." })
    .trim()
    .min(2, "Add a web address.")
    .max(120, "Keep the address under 120 characters.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only."),
  description: optionalLongText(1200, "Keep the description under 1200 characters."),
  details: optionalLongText(2000, "Keep the details under 2000 characters."),
  priceFils: z
    .number({ invalid_type_error: "Enter a price." })
    .int()
    .min(1, "Enter a price.")
    .max(10_000_000, "That price is too high."),
  compareAtFils: z.number().int().min(0).max(10_000_000).nullable(),
  categoryId: z.string().uuid().nullable(),
  material: z.enum(["silver", "rose-gold", "gold", "enamel", "mixed"]),
  imageUrl: imagePath,
  altText: optionalLongText(200, "Keep the image description under 200 characters."),
  stock: z.number().int().min(0, "Stock cannot be negative.").max(99_999),
  lowStockThreshold: z.number().int().min(0).max(9_999),
  sku: optionalLongText(40, "Keep the SKU under 40 characters."),
  sortOrder: z.number().int().min(0).max(9_999),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export type ProductInput = z.infer<typeof productInputSchema>;

/** Any form: first message per field name. */
export function toFormErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string") errors[key] ??= issue.message;
  }

  return errors;
}

/** Only allow same-site paths, so ?next= cannot bounce people off the site. */
export function safeNextPath(value: string | undefined | null, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
