import { and, asc, count, eq, ilike, lte, or, type SQL } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";

import { adjustStockAction, setProductActiveAction } from "@/app/admin/products/actions";
import { AdminHeading, Card, EmptyState, Pagination, StatusPill } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { categories, products } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatNumber } from "@/lib/format";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export const metadata = { title: "Products" };

const PAGE_SIZE = 20;

type SearchParams = Promise<{
  q?: string;
  category?: string;
  filter?: string;
  page?: string;
}>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 120);
  const categoryId = (params.category ?? "").trim();
  const filter = ["active", "archived", "low"].includes(params.filter ?? "")
    ? (params.filter as "active" | "archived" | "low")
    : "all";
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const db = getDb();
  const filters: SQL[] = [];

  if (query) {
    const pattern = `%${query}%`;
    const search = or(ilike(products.name, pattern), ilike(products.sku, pattern));
    if (search) filters.push(search);
  }
  if (categoryId) filters.push(eq(products.categoryId, categoryId));
  if (filter === "active") filters.push(eq(products.isActive, true));
  if (filter === "archived") filters.push(eq(products.isActive, false));
  if (filter === "low") {
    filters.push(and(eq(products.isActive, true), lte(products.stock, products.lowStockThreshold))!);
  }

  const where = filters.length > 0 ? and(...filters) : undefined;

  const [rows, totals, categoryRows] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        priceFils: products.priceFils,
        stock: products.stock,
        lowStockThreshold: products.lowStockThreshold,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        imageUrl: products.imageUrl,
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(where)
      .orderBy(asc(products.sortOrder), asc(products.name))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ value: count() }).from(products).where(where),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
  ]);

  const total = totals[0]?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function hrefFor(nextPage: number) {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (categoryId) search.set("category", categoryId);
    if (filter !== "all") search.set("filter", filter);
    if (nextPage > 1) search.set("page", String(nextPage));
    const qs = search.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  }

  return (
    <div>
      <AdminHeading
        title="Products"
        description="Every charm in the collection. Change stock here, or open a charm to edit it."
        actions={
          <Link href="/admin/products/new" className={buttonStyles({ variant: "primary", size: "sm" })}>
            Add a charm
          </Link>
        }
      />

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "all", label: "All" },
          { key: "active", label: "Live" },
          { key: "low", label: "Low stock" },
          { key: "archived", label: "Archived" },
        ].map((tab) => {
          const search = new URLSearchParams();
          if (query) search.set("q", query);
          if (categoryId) search.set("category", categoryId);
          if (tab.key !== "all") search.set("filter", tab.key);
          const qs = search.toString();

          return (
            <Link
              key={tab.key}
              href={qs ? `/admin/products?${qs}` : "/admin/products"}
              className={cn(
                "rounded-full px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors",
                filter === tab.key
                  ? "bg-burgundy text-white"
                  : "bg-white text-burgundy/65 ring-1 ring-burgundy/10 hover:text-burgundy",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <Card className="mt-5">
        <div className="flex flex-col gap-3 border-b border-burgundy/10 p-4 sm:p-5">
          <form method="get" action="/admin/products" className="flex flex-wrap gap-2">
            <label htmlFor="admin-product-search" className="sr-only">
              Search products
            </label>
            <div className="min-w-[180px] flex-1">
              <Input
                id="admin-product-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search name or SKU"
                className="py-2.5 text-sm"
              />
            </div>
            <label htmlFor="admin-product-category" className="sr-only">
              Category
            </label>
            <select
              id="admin-product-category"
              name="category"
              defaultValue={categoryId}
              className="rounded-2xl border border-burgundy/15 bg-white px-3 py-2.5 text-sm text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
            >
              <option value="">Every category</option>
              {categoryRows.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {filter !== "all" ? <input type="hidden" name="filter" value={filter} /> : null}
            <button type="submit" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              Search
            </button>
          </form>
          <p className="text-[12px] text-burgundy/55">
            {formatNumber(total)} {total === 1 ? "charm" : "charms"}
          </p>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No charms here"
            description="Try another filter, or add the first charm."
            action={{ href: "/admin/products/new", label: "Add a charm" }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-burgundy/10 text-[10px] uppercase tracking-[0.18em] text-burgundy/50">
                  <th scope="col" className="px-5 py-3 font-medium">Charm</th>
                  <th scope="col" className="px-5 py-3 font-medium">Category</th>
                  <th scope="col" className="px-5 py-3 font-medium">Price</th>
                  <th scope="col" className="px-5 py-3 font-medium">Stock</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-burgundy/5 text-[13px] text-burgundy/80 last:border-0 hover:bg-pink-mist/50"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-pink-soft">
                          {row.imageUrl ? (
                            <Image
                              src={row.imageUrl}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${row.id}`}
                            className="block truncate font-medium text-burgundy hover:underline"
                          >
                            {row.name}
                          </Link>
                          <p className="truncate text-[11px] text-burgundy/45">/{row.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-burgundy/60">{row.categoryName ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3">{formatPrice(row.priceFils)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        <form action={adjustStockAction}>
                          <input type="hidden" name="productId" value={row.id} />
                          <input type="hidden" name="delta" value="-1" />
                          <button
                            aria-label={`One fewer ${row.name}`}
                            className="grid h-6 w-6 place-items-center rounded-full ring-1 ring-burgundy/15 hover:bg-white"
                          >
                            −
                          </button>
                        </form>
                        <span
                          className={cn(
                            "w-7 text-center tabular-nums",
                            row.stock <= 0
                              ? "font-medium text-red-700"
                              : row.stock <= row.lowStockThreshold
                                ? "font-medium text-amber-700"
                                : "",
                          )}
                        >
                          {row.stock}
                        </span>
                        <form action={adjustStockAction}>
                          <input type="hidden" name="productId" value={row.id} />
                          <input type="hidden" name="delta" value="1" />
                          <button
                            aria-label={`One more ${row.name}`}
                            className="grid h-6 w-6 place-items-center rounded-full ring-1 ring-burgundy/15 hover:bg-white"
                          >
                            +
                          </button>
                        </form>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {!row.isActive ? (
                        <StatusPill>Archived</StatusPill>
                      ) : row.stock <= 0 ? (
                        <StatusPill tone="bad">Sold out</StatusPill>
                      ) : row.stock <= row.lowStockThreshold ? (
                        <StatusPill tone="warn">Low</StatusPill>
                      ) : (
                        <StatusPill tone="good">Live</StatusPill>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <Link
                        href={`/admin/products/${row.id}`}
                        className="text-[11px] uppercase tracking-[0.12em] text-burgundy/60 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy"
                      >
                        Edit
                      </Link>
                      <form action={setProductActiveAction} className="ml-3 inline">
                        <input type="hidden" name="productId" value={row.id} />
                        <input type="hidden" name="active" value={row.isActive ? "false" : "true"} />
                        <button className="text-[11px] uppercase tracking-[0.12em] text-burgundy/45 underline decoration-burgundy/15 underline-offset-4 hover:text-burgundy">
                          {row.isActive ? "Archive" : "Restore"}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </Card>
    </div>
  );
}
