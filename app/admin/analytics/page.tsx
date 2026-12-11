import { asc, count, desc, eq, sql } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";

import { AdminHeading, Card, EmptyState, StatCard } from "@/components/admin/ui";
import { productViews, products } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Analytics" };

const DAYS = 14;

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function AdminAnalyticsPage() {
  const db = getDb();

  const [totals] = await db
    .select({
      all: count(),
      sevenDays:
        sql<number>`count(*) filter (where ${productViews.createdAt} > now() - interval '7 days')`.mapWith(
          Number,
        ),
      thirtyDays:
        sql<number>`count(*) filter (where ${productViews.createdAt} > now() - interval '30 days')`.mapWith(
          Number,
        ),
    })
    .from(productViews);

  const dailyRows = await db
    .select({
      day: sql<string>`to_char(${productViews.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`,
      views: count(),
    })
    .from(productViews)
    .where(sql`${productViews.createdAt} > now() - interval '${sql.raw(String(DAYS))} days'`)
    .groupBy(sql`to_char(${productViews.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(${productViews.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`);

  const topProducts = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      imageUrl: products.imageUrl,
      isActive: products.isActive,
      views: count(productViews.id),
    })
    .from(products)
    .leftJoin(productViews, eq(productViews.productId, products.id))
    .groupBy(products.id)
    .orderBy(desc(count(productViews.id)))
    .limit(8);

  const daily = new Map(dailyRows.map((row) => [row.day, Number(row.views)]));
  const series = Array.from({ length: DAYS }, (_, index) => {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - (DAYS - 1 - index));
    const key = dayKey(date);
    return {
      key,
      label: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(
        date,
      ),
      views: Number(daily.get(key) ?? 0),
    };
  });

  const peak = Math.max(1, ...series.map((day) => day.views));
  const totalViews = Number(totals?.all ?? 0);

  return (
    <div>
      <AdminHeading
        title="Analytics"
        description="Product page interest from the last two weeks. Views are recorded when someone opens a charm."
        actions={
          <Link href="/shop" className="text-[11px] uppercase tracking-[0.14em] text-burgundy/55 hover:text-burgundy">
            Open the shop
          </Link>
        }
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <StatCard label="Views, 7 days" value={formatNumber(totals?.sevenDays ?? 0)} />
        <StatCard label="Views, 30 days" value={formatNumber(totals?.thirtyDays ?? 0)} />
        <StatCard label="All-time views" value={formatNumber(totalViews)} />
      </div>

      <Card className="mt-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-burgundy">Charm views, {DAYS} days</h2>
          <p className="text-[12px] text-burgundy/50">Peak day: {formatNumber(peak)} views</p>
        </div>

        <div className="mt-6 flex h-40 items-end gap-1.5" role="img" aria-label="Daily charm views for the last two weeks">
          {series.map((day) => (
            <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[9px] text-burgundy/45 opacity-0 transition-opacity group-hover:opacity-100">
                {day.views}
              </span>
              <div
                className="w-full rounded-t-md bg-burgundy/80 transition-colors group-hover:bg-burgundy"
                style={{ height: `${Math.max(3, (day.views / peak) * 100)}%` }}
                title={`${day.label}: ${day.views}`}
              />
            </div>
          ))}
        </div>

        <div className="mt-2 flex gap-1.5">
          {series.map((day, index) => (
            <p
              key={day.key}
              className="flex-1 text-center text-[8px] uppercase tracking-[0.06em] text-burgundy/40"
            >
              {index % 2 === 0 ? day.label : ""}
            </p>
          ))}
        </div>

        {totalViews === 0 ? (
          <p className="mt-4 text-[12px] text-burgundy/50">
            No views recorded yet. Open a charm on the storefront to see it here.
          </p>
        ) : null}
      </Card>

      <Card className="mt-5">
        <div className="border-b border-burgundy/10 px-5 py-4">
          <h2 className="font-display text-2xl text-burgundy">Most viewed charms</h2>
        </div>

        {topProducts.length === 0 || totalViews === 0 ? (
          <EmptyState
            title="No views yet"
            description="Charm views appear as customers browse the shop."
            action={{ href: "/admin/products", label: "Manage products" }}
          />
        ) : (
          <ul className="divide-y divide-burgundy/5">
            {topProducts.map((product, index) => (
              <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-4 text-[11px] text-burgundy/35">{index + 1}</span>
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-pink-soft">
                  {product.imageUrl ? (
                    <Image src={product.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="block truncate text-[13px] font-medium text-burgundy hover:underline"
                  >
                    {product.name}
                  </Link>
                  {!product.isActive ? (
                    <p className="text-[10px] uppercase tracking-[0.12em] text-burgundy/40">Archived</p>
                  ) : null}
                </div>
                <p className="text-[12px] tabular-nums text-burgundy/60">
                  {formatNumber(Number(product.views))} views
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
