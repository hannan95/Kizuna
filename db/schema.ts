import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { user } from "./auth-schema";

/**
 * Phase 1 waitlist.
 *
 * Emails are stored trimmed + lowercased, so the unique index is enough to
 * deduplicate. `emailSentAt` records the welcome email so retries and future
 * launch announcements can skip people who already received them.
 *
 * Phase 2 will add customer accounts; linking happens by comparing the
 * normalised email, so nothing here needs to change to support it.
 */
export const waitlist = pgTable(
  "waitlist",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    name: varchar("name", { length: 120 }),
    instagram: varchar("instagram", { length: 80 }),
    source: varchar("source", { length: 40 }).notNull().default("landing"),
    // Set when the person later creates an account with the same email.
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
    // Last time the launch announcement was sent to this address.
    launchEmailAt: timestamp("launch_email_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("waitlist_created_at_idx").on(table.createdAt)],
);

export type WaitlistRow = typeof waitlist.$inferSelect;
export type NewWaitlistRow = typeof waitlist.$inferInsert;

// --- Catalogue ------------------------------------------------------------

/** Charm groupings shown as filter chips in the shop and the bracelet builder. */
export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    description: text("description"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("categories_sort_order_idx").on(table.sortOrder)],
);

/** A single Italian charm. Prices are stored in fils (1 AED = 100 fils). */
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description"),
    details: text("details"),
    priceFils: integer("price_fils").notNull().default(4900),
    compareAtFils: integer("compare_at_fils"),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    material: varchar("material", { length: 40 }).notNull().default("silver"),
    imageUrl: text("image_url"),
    altText: varchar("alt_text", { length: 200 }),
    stock: integer("stock").notNull().default(0),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(5),
    sku: varchar("sku", { length: 40 }),
    isActive: boolean("is_active").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("products_category_idx").on(table.categoryId),
    index("products_active_sort_idx").on(table.isActive, table.sortOrder),
  ],
);

/** Extra gallery shots. The first image (lowest sortOrder) is the card image. */
export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: varchar("alt", { length: 200 }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("product_images_product_idx").on(table.productId, table.sortOrder)],
);

/** Every stock change, so the admin can see where the numbers came from. */
export const inventoryLogs = pgTable(
  "inventory_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    delta: integer("delta").notNull(),
    stockAfter: integer("stock_after").notNull(),
    reason: varchar("reason", { length: 40 }).notNull().default("adjustment"),
    note: varchar("note", { length: 200 }),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("inventory_logs_product_idx").on(table.productId, table.createdAt)],
);

/** Curated gift sets: a fixed bundle sold at one price. */
export const bundles = pgTable("bundles", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  priceFils: integer("price_fils").notNull(),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bundleItems = pgTable(
  "bundle_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bundleId: uuid("bundle_id")
      .notNull()
      .references(() => bundles.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
  },
  (table) => [uniqueIndex("bundle_items_unique_idx").on(table.bundleId, table.productId)],
);

/** Small key/value store for storefront copy and toggles. */
export const settings = pgTable("settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** One row per product page view; the analytics dashboard aggregates these. */
export const productViews = pgTable(
  "product_views",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    source: varchar("source", { length: 40 }).notNull().default("shop"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("product_views_product_idx").on(table.productId, table.createdAt)],
);

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type ProductImage = typeof productImages.$inferSelect;
export type Bundle = typeof bundles.$inferSelect;
export type BundleItem = typeof bundleItems.$inferSelect;

// Accounts, sessions and roles (Better Auth).
export * from "./auth-schema";
