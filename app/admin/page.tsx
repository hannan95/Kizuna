import { and, count, desc, eq, lte, sql } from "drizzle-orm";
import Link from "next/link";

import { AdminHeading, Card, StatCard, StatusPill } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { bundles, categories, productViews, products, user, waitlist } from "@/db/schema";
import { isDatabaseConfigured, getDb } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

async function loadOverview() {
  const db = getDb();

  const [productStats] = await db
    .select({
      total: count(),
      active: sql<number>`count(*) filter (where ${products.isActive})`.mapWith(Number),
      lowStock:
        sql<number>`count(*) filter (where ${products.isActive} and ${products.stock} <= ${products.lowStockThreshold})`.mapWith(
          Number,
        ),
      soldOut:
        sql<number>`count(*) filter (where ${products.isActive} and ${products.stock} <= 0)`.mapWith(
          Number,
        ),
    })
    .from(products);

  const [customerCount] = await db.select({ value: count() }).from(user);
  const [categoryCount] = await db.select({ value: count() }).from(categories);
  const [bundleCount] = await db.select({ value: count() }).from(bundles);

  const [waitlistStats] = await db
    .select({
      total: count(),
      pendingLaunch:
        sql<number>`count(*) filter (where ${waitlist.launchEmailAt} is null)`.mapWith(Number),
    })
    .from(waitlist);

  const [viewStats] = await db
    .select({
      lastSevenDays:
        sql<number>`count(*) filter (where ${productViews.createdAt} > now() - interval '7 days')`.mapWith(
          Number,
        ),
      total: count(),
    })
    .from(productViews);

  const recentSignups = await db
    .select()
    .from(waitlist)
    .orderBy(desc(waitlist.createdAt))
    .limit(5);

  const lowStock = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      stock: products.stock,
      priceFils: products.priceFils,
      isActive: products.isActive,
    })
    .from(products)
    .where(and(eq(products.isActive, true), lte(products.stock, products.lowStockThreshold)))
    .orderBy(products.stock)
    .limit(6);

  return {
    productStats,
    customerCount: customerCount?.value ?? 0,
    categoryCount: categoryCount?.value ?? 0,
    bundleCount: bundleCount?.value ?? 0,
    waitlistStats,
    viewStats,
    recentSignups,
    lowStock,
  };
}

export default async function AdminOverviewPage() {
  if (!isDatabaseConfigured()) {
    return (
      <Card className="p-8">
        <h1 className="font-display text-3xl text-burgundy">Database not connected</h1>
        <p className="mt-2 text-[14px] text-burgundy/65">
          Add DATABASE_URL to .env.local, then run npm run db:migrate.
        </p>
      </Card>
    );
  }

  let data: Awaited<ReturnType<typeof loadOverview>> | null = null;
  let error: string | null = null;

  try {
    data = await loadOverview();
  } catch (loadError) {
    console.error("[admin] overview failed", loadError);
    error = "The database could not be read. Check the connection and migrations.";
  }

  if (!data) {
    return (
      <Card className="p-8">
        <h1 className="font-display text-3xl text-burgundy">Something is not connected</h1>
        <p className="mt-2 text-[14px] text-burgundy/65">{error}</p>
      </Card>
    );
  }

  const activeProducts = data.productStats?.active ?? 0;
  const lowStock = data.productStats?.lowStock ?? 0;
  const soldOut = data.productStats?.soldOut ?? 0;

  return (
    <div>
      <AdminHeading
        title="Overview"
        description="The store at a glance: stock, customers, the waitlist and charm interest."
        actions={
          <>
            <Link href="/admin/products/new" className={buttonStyles({ variant: "primary", size: "sm" })}>
              Add a charm
            </Link>
            <Link href="/shop" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              View shop
            </Link>
          </>
        }
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active charms"
          value={formatNumber(activeProducts)}
          note={`${formatNumber(data.productStats?.total ?? 0)} in total`}
          href="/admin/products"
        />
        <StatCard
          label="Stock alerts"
          value={formatNumber(lowStock)}
          note={`${soldOut} sold out`}
          href="/admin/products?filter=low"
        />
        <StatCard
          label="Customers"
          value={formatNumber(data.customerCount)}
          note="Accounts on the site"
          href="/admin/customers"
        />
        <StatCard
          label="Waitlist"
          value={formatNumber(data.waitlistStats?.total ?? 0)}
          note="Not yet launched"
          href="/admin/waitlist"
        />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Charm views, 7 days"
          value={formatNumber(data.viewStats?.lastSevenDays ?? 0)}
          note="Product pages opened"
          href="/admin/analytics"
        />
        <StatCard
          label="Categories"
          value={formatNumber(data.categoryCount)}
          note="Filter groups in the shop"
          href="/admin/categories"
        />
        <StatCard
          label="Gift sets"
          value={formatNumber(data.bundleCount)}
          note="Curated bundles"
          href="/admin/gift-sets"
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-burgundy/10 px-5 py-4">
            <h2 className="font-display text-2xl text-burgundy">Stock to watch</h2>
            <Link href="/admin/products?filter=low" className="text-[11px] uppercase tracking-[0.14em] text-burgundy/55 hover:text-burgundy">
              All products
            </Link>
          </div>

          {data.lowStock.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-burgundy/55">Every charm is well stocked.</p>
          ) : (
            <ul className="divide-y divide-burgundy/5">
              {data.lowStock.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-burgundy">{item.name}</p>
                    <p className="text-[12px] text-burgundy/50">{formatPrice(item.priceFils)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.stock <= 0 ? (
                      <StatusPill tone="bad">Sold out</StatusPill>
                    ) : (
                      <StatusPill tone="warn">{item.stock} left</StatusPill>
                    )}
                    <Link
                      href={`/admin/products/${item.id}`}
                      className="text-[11px] uppercase tracking-[0.12em] text-burgundy/55 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3 border-b border-burgundy/10 px-5 py-4">
            <h2 className="font-display text-2xl text-burgundy">Newest signups</h2>
            <Link href="/admin/waitlist" className="text-[11px] uppercase tracking-[0.14em] text-burgundy/55 hover:text-burgundy">
              Waitlist
            </Link>
          </div>

          {data.recentSignups.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-burgundy/55">No signups yet.</p>
          ) : (
            <ul className="divide-y divide-burgundy/5">
              {data.recentSignups.map((row) => (
                <li key={row.id} className="px-5 py-3.5">
                  <p className="truncate text-[14px] font-medium text-burgundy">{row.email}</p>
                  <p className="text-[12px] text-burgundy/50">
                    {row.name ?? "No name"} · {formatDate(row.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
