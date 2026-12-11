"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { categories } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { safeSlug } from "@/lib/slug";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Give the category a name.").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Add a web address.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  description: z.string().trim().max(400).optional(),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export type CategoryState = { status: "idle" | "error" | "success"; message?: string };


function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createCategoryAction(
  _previous: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  await requireAdmin("/admin/categories");

  const name = text(formData, "name");
  const parsed = categorySchema.safeParse({
    name,
    slug: text(formData, "slug") || safeSlug(name),
    description: text(formData, "description") || undefined,
    sortOrder: Number.parseInt(text(formData, "sortOrder") || "0", 10),
    isActive: true,
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the fields." };
  }

  try {
    await getDb().insert(categories).values({ ...parsed.data, description: parsed.data.description ?? null });
  } catch (error) {
    console.error("[admin] category create failed", error);
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "23505") {
      return { status: "error", message: "That web address is already in use." };
    }
    return { status: "error", message: "The category could not be saved." };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  return { status: "success", message: "Category added." };
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/categories");

  const id = text(formData, "categoryId");
  if (!id) return;

  const parsed = categorySchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description") || undefined,
    sortOrder: Number.parseInt(text(formData, "sortOrder") || "0", 10),
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) return;

  await getDb()
    .update(categories)
    .set({ ...parsed.data, description: parsed.data.description ?? null })
    .where(eq(categories.id, id));

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
}

/** Removes an empty category. Categories that still hold charms keep them. */
export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/categories");

  const id = text(formData, "categoryId");
  if (!id) return;

  await getDb().delete(categories).where(eq(categories.id, id));

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
}
