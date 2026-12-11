"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { bundleItems, bundles } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { parsePriceToFils } from "@/lib/money";
import { safeSlug } from "@/lib/slug";

const bundleSchema = z.object({
  name: z.string().trim().min(2, "Give the set a name.").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Add a web address.")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  description: z.string().trim().max(600).optional(),
  priceFils: z.number().int().min(1, "Enter a price.").max(10_000_000),
  imageUrl: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => value === "" || /^(https?:\/\/|\/)/.test(value), "Use https:// or a / path.")
    .optional(),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
  productIds: z.array(z.string().uuid()),
});

export type BundleState = { status: "idle" | "error"; message?: string };


function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parse(formData: FormData) {
  const name = text(formData, "name");
  return bundleSchema.safeParse({
    name,
    slug: text(formData, "slug") || safeSlug(name),
    description: text(formData, "description") || undefined,
    priceFils: parsePriceToFils(text(formData, "price")) ?? Number.NaN,
    imageUrl: text(formData, "imageUrl") || undefined,
    sortOrder: Number.parseInt(text(formData, "sortOrder") || "0", 10),
    isActive: formData.get("isActive") === "on",
    productIds: formData.getAll("productIds").filter((value): value is string => typeof value === "string"),
  });
}

export async function createBundleAction(
  _previous: BundleState,
  formData: FormData,
): Promise<BundleState> {
  await requireAdmin("/admin/gift-sets");

  const parsed = parse(formData);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the fields." };
  }

  let id: string;

  try {
    const db = getDb();
    const [row] = await db
      .insert(bundles)
      .values({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description ?? null,
        priceFils: parsed.data.priceFils,
        imageUrl: parsed.data.imageUrl ?? null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .returning({ id: bundles.id });

    id = row.id;

    if (parsed.data.productIds.length > 0) {
      await db.insert(bundleItems).values(
        parsed.data.productIds.map((productId) => ({
          bundleId: id,
          productId,
          quantity: 1,
        })),
      );
    }
  } catch (error) {
    console.error("[admin] gift set create failed", error);
    return { status: "error", message: "The gift set could not be saved." };
  }

  revalidatePath("/admin/gift-sets");
  revalidatePath("/shop");
  redirect(`/admin/gift-sets/${id}?created=1`);
}

export async function updateBundleAction(
  _previous: BundleState,
  formData: FormData,
): Promise<BundleState> {
  await requireAdmin("/admin/gift-sets");

  const id = text(formData, "id");
  if (!id) return { status: "error", message: "That gift set is missing an id." };

  const parsed = parse(formData);
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the fields." };
  }

  try {
    const db = getDb();
    await db
      .update(bundles)
      .set({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description ?? null,
        priceFils: parsed.data.priceFils,
        imageUrl: parsed.data.imageUrl ?? null,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .where(eq(bundles.id, id));

    await db.delete(bundleItems).where(eq(bundleItems.bundleId, id));

    if (parsed.data.productIds.length > 0) {
      await db.insert(bundleItems).values(
        parsed.data.productIds.map((productId) => ({
          bundleId: id,
          productId,
          quantity: 1,
        })),
      );
    }
  } catch (error) {
    console.error("[admin] gift set update failed", error);
    return { status: "error", message: "The changes could not be saved." };
  }

  revalidatePath("/admin/gift-sets");
  revalidatePath(`/admin/gift-sets/${id}`);
  revalidatePath("/shop");
  redirect(`/admin/gift-sets/${id}?saved=1`);
}

export async function toggleBundleAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/gift-sets");

  const id = text(formData, "bundleId");
  const active = text(formData, "active") === "true";
  if (!id) return;

  await getDb().update(bundles).set({ isActive: active }).where(eq(bundles.id, id));

  revalidatePath("/admin/gift-sets");
  revalidatePath("/shop");
}
