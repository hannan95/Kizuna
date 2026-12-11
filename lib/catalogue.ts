import { and, asc, count, desc, eq, sql } from "drizzle-orm";

import {
  bundleItems,
  bundles,
  categories,
  productImages,
  products,
  type Bundle,
  type Product,
} from "@/db/schema";
import { getDb } from "@/lib/db";

export type ShopProduct = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  priceFils: number;
  compareAtFils: number | null;
  imageUrl: string | null;
  altText: string | null;
  material: string;
  stock: number;
  isFeatured: boolean;
  categoryName: string | null;
  categorySlug: string | null;
};

export type CategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
};

const productColumns = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  description: products.description,
  priceFils: products.priceFils,
  compareAtFils: products.compareAtFils,
  imageUrl: products.imageUrl,
  altText: products.altText,
  material: products.material,
  stock: products.stock,
  isFeatured: products.isFeatured,
  categoryName: categories.name,
  categorySlug: categories.slug,
};

export async function getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const db = getDb();

  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      productCount: sql<number>`count(${products.id}) filter (where ${products.isActive})`.mapWith(
        Number,
      ),
    })
    .from(categories)
    // A finish category (silver, rose gold, gold) also matches the product's
    // material, so those chips collect every charm in that finish.
    .leftJoin(
      products,
      sql`${products.categoryId} = ${categories.id} or ${products.material} = ${categories.slug}`,
    )
    .where(eq(categories.isActive, true))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return rows;
}

export async function getShopProducts(options: {
  categorySlug?: string;
  categoryId?: string;
  limit?: number;
  featuredOnly?: boolean;
} = {}): Promise<ShopProduct[]> {
  const db = getDb();
  const filters = [eq(products.isActive, true)];

  if (options.categoryId) filters.push(eq(products.categoryId, options.categoryId));
  if (options.categorySlug) {
    filters.push(
      sql`(${categories.slug} = ${options.categorySlug} or ${products.material} = ${options.categorySlug})`,
    );
  }
  if (options.featuredOnly) filters.push(eq(products.isFeatured, true));

  const query = db
    .select(productColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...filters))
    .orderBy(asc(products.sortOrder), asc(products.name));

  const rows = options.limit ? await query.limit(options.limit) : await query;
  return rows;
}

export async function getProductBySlug(slug: string) {
  const db = getDb();

  const [row] = await db
    .select({
      ...productColumns,
      details: products.details,
      lowStockThreshold: products.lowStockThreshold,
      categoryId: products.categoryId,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);

  if (!row) return null;

  const gallery = await db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, row.id))
    .orderBy(asc(productImages.sortOrder));

  return { ...row, gallery };
}

export async function getRelatedProducts(
  categoryId: string | null,
  excludeId: string,
  limit = 4,
): Promise<ShopProduct[]> {
  const db = getDb();
  const filters = [eq(products.isActive, true)];

  if (categoryId) filters.push(eq(products.categoryId, categoryId));

  const rows = await db
    .select(productColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...filters, sql`${products.id} <> ${excludeId}`))
    .orderBy(asc(products.sortOrder))
    .limit(limit);

  if (rows.length > 0) return rows;

  return db
    .select(productColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), sql`${products.id} <> ${excludeId}`))
    .orderBy(desc(products.isFeatured), asc(products.sortOrder))
    .limit(limit);
}

export type GiftSet = Bundle & {
  items: { productId: string; name: string; quantity: number; imageUrl: string | null }[];
};

export async function getGiftSets(activeOnly = true): Promise<GiftSet[]> {
  const db = getDb();
  const rows = activeOnly
    ? await db
        .select()
        .from(bundles)
        .where(eq(bundles.isActive, true))
        .orderBy(asc(bundles.sortOrder))
    : await db.select().from(bundles).orderBy(asc(bundles.sortOrder));

  if (rows.length === 0) return [];

  const items = await db
    .select({
      bundleId: bundleItems.bundleId,
      productId: bundleItems.productId,
      quantity: bundleItems.quantity,
      name: products.name,
      imageUrl: products.imageUrl,
    })
    .from(bundleItems)
    .innerJoin(products, eq(products.id, bundleItems.productId))
    .orderBy(asc(products.name));

  return rows.map((bundle) => ({
    ...bundle,
    items: items
      .filter((item) => item.bundleId === bundle.id)
      .map(({ productId, name, quantity, imageUrl }) => ({ productId, name, quantity, imageUrl })),
  }));
}

export async function getStorefrontCounts() {
  const db = getDb();

  const [productCount] = await db
    .select({ value: count() })
    .from(products)
    .where(eq(products.isActive, true));

  const [categoryCount] = await db
    .select({ value: count() })
    .from(categories)
    .where(eq(categories.isActive, true));

  return {
    products: productCount?.value ?? 0,
    categories: categoryCount?.value ?? 0,
  };
}
