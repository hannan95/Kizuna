"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { inventoryLogs, products } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { parsePriceToFils } from "@/lib/money";
import { productInputSchema, toFormErrors } from "@/lib/validation";

export type ProductFormState = {
  status: "idle" | "error";
  message?: string;
  errors?: Record<string, string>;
};


function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function checked(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function numberOrNaN(formData: FormData, key: string): number {
  const raw = text(formData, key).trim();
  if (!raw) return Number.NaN;
  return Number.parseInt(raw, 10);
}

function parseForm(formData: FormData) {
  const compareAt = parsePriceToFils(text(formData, "compareAt"));
  const rawCompare = text(formData, "compareAt").trim();

  return productInputSchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug").toLowerCase(),
    description: text(formData, "description"),
    details: text(formData, "details"),
    priceFils: parsePriceToFils(text(formData, "price")) ?? Number.NaN,
    compareAtFils: rawCompare ? compareAt : null,
    categoryId: text(formData, "categoryId") || null,
    material: text(formData, "material") || "silver",
    imageUrl: text(formData, "imageUrl"),
    altText: text(formData, "altText"),
    stock: Number.parseInt(text(formData, "stock") || "0", 10),
    lowStockThreshold: Number.parseInt(text(formData, "lowStockThreshold") || "5", 10),
    sku: text(formData, "sku"),
    sortOrder: Number.parseInt(text(formData, "sortOrder") || "0", 10),
    isActive: checked(formData, "isActive"),
    isFeatured: checked(formData, "isFeatured"),
  });
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  );
}

/** Creates a charm, records its opening stock and opens the edit screen. */
export async function createProductAction(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin("/admin/products");

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: toFormErrors(parsed.error),
    };
  }

  let newId: string;

  try {
    const db = getDb();
    const [row] = await db
      .insert(products)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning({ id: products.id });

    newId = row.id;

    if (parsed.data.stock > 0) {
      await db.insert(inventoryLogs).values({
        productId: newId,
        delta: parsed.data.stock,
        stockAfter: parsed.data.stock,
        reason: "opening",
        note: "Opening stock",
      });
    }
  } catch (error) {
    console.error("[admin] create product failed", error);
    if (isUniqueViolation(error)) {
      return {
        status: "error",
        message: "That web address is already used by another charm.",
        errors: { slug: "This address is taken. Try another." },
      };
    }
    return { status: "error", message: "The charm could not be saved. Check the server log." };
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect(`/admin/products/${newId}?created=1`);
}

export async function updateProductAction(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin("/admin/products");

  const id = text(formData, "id");
  if (!id) return { status: "error", message: "That product is missing an id." };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      errors: toFormErrors(parsed.error),
    };
  }

  try {
    const db = getDb();
    const [before] = await db
      .select({ stock: products.stock })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!before) return { status: "error", message: "That product no longer exists." };

    await db
      .update(products)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(products.id, id));

    const delta = parsed.data.stock - before.stock;
    if (delta !== 0) {
      await db.insert(inventoryLogs).values({
        productId: id,
        delta,
        stockAfter: parsed.data.stock,
        reason: "edit",
        note: "Changed on the product form",
      });
    }
  } catch (error) {
    console.error("[admin] update product failed", error);
    if (isUniqueViolation(error)) {
      return {
        status: "error",
        message: "That web address is already used by another charm.",
        errors: { slug: "This address is taken. Try another." },
      };
    }
    return { status: "error", message: "The changes could not be saved. Check the server log." };
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/shop");
  redirect(`/admin/products/${id}?saved=1`);
}

/** Quick "+/-" stock change from the product list. */
export async function adjustStockAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/products");

  const id = text(formData, "productId");
  const delta = Number.parseInt(text(formData, "delta"), 10);

  if (!id || !Number.isFinite(delta) || delta === 0) return;

  const db = getDb();
  const [before] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(eq(products.id, id))
    .limit(1);

  if (!before) return;

  const stockAfter = Math.max(0, before.stock + delta);
  const applied = stockAfter - before.stock;

  await db
    .update(products)
    .set({ stock: stockAfter, updatedAt: new Date() })
    .where(eq(products.id, id));

  if (applied !== 0) {
    await db.insert(inventoryLogs).values({
      productId: id,
      delta: applied,
      stockAfter,
      reason: "adjustment",
      note: "Quick stock change",
    });
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
}

export async function setProductActiveAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/products");

  const id = text(formData, "productId");
  const active = text(formData, "active") === "true";

  if (!id) return;

  await getDb()
    .update(products)
    .set({ isActive: active, updatedAt: new Date() })
    .where(eq(products.id, id));

  revalidatePath("/admin/products");
  revalidatePath("/shop");
}
