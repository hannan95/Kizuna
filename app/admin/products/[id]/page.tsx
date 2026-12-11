import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminHeading, Card } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { buttonStyles } from "@/components/ui/button";
import { categories, inventoryLogs, products } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { filsToInput } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata = { title: "Edit charm" };

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ created?: string; saved?: string }>;

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const flags = await searchParams;

  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const db = getDb();
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) notFound();

  const [categoryRows, logs] = await Promise.all([
    db
      .select({ id: categories.id, name: categories.name, isActive: categories.isActive })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db
      .select()
      .from(inventoryLogs)
      .where(eq(inventoryLogs.productId, id))
      .orderBy(desc(inventoryLogs.createdAt))
      .limit(8),
  ]);

  return (
    <div>
      <AdminHeading
        title={product.name}
        description={`/shop/${product.slug}`}
        actions={
          <>
            <Link
              href={`/shop/${product.slug}`}
              className={buttonStyles({ variant: "ghost", size: "sm" })}
            >
              View in shop
            </Link>
            <Link href="/admin/products" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              All products
            </Link>
          </>
        }
      />

      {flags.created ? (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
          Charm created. It is live in the shop.
        </p>
      ) : null}
      {flags.saved ? (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
          Changes saved.
        </p>
      ) : null}

      <div className="mt-7">
        <ProductForm
          mode="edit"
          categories={categoryRows.filter((category) => category.isActive)}
          defaults={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            description: product.description ?? "",
            details: product.details ?? "",
            price: filsToInput(product.priceFils),
            compareAt: filsToInput(product.compareAtFils),
            categoryId: product.categoryId ?? "",
            material: product.material,
            imageUrl: product.imageUrl ?? "",
            altText: product.altText ?? "",
            stock: String(product.stock),
            lowStockThreshold: String(product.lowStockThreshold),
            sku: product.sku ?? "",
            sortOrder: String(product.sortOrder),
            isActive: product.isActive,
            isFeatured: product.isFeatured,
          }}
        />
      </div>

      <Card className="mt-6">
        <div className="border-b border-burgundy/10 px-5 py-4">
          <h2 className="font-display text-2xl text-burgundy">Stock history</h2>
        </div>
        {logs.length === 0 ? (
          <p className="px-5 py-6 text-[13px] text-burgundy/55">No stock changes recorded yet.</p>
        ) : (
          <ul className="divide-y divide-burgundy/5">
            {logs.map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="text-[13px] font-medium text-burgundy">
                    {log.delta > 0 ? `+${log.delta}` : log.delta} → {log.stockAfter} in stock
                  </p>
                  <p className="text-[11px] text-burgundy/50">
                    {log.reason}
                    {log.note ? ` · ${log.note}` : ""}
                  </p>
                </div>
                <p className="text-[11px] text-burgundy/45">{formatDateTime(log.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
