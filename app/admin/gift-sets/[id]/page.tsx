import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { AdminHeading } from "@/components/admin/ui";
import { GiftSetForm } from "@/components/admin/gift-set-form";
import { bundleItems, bundles, products } from "@/db/schema";
import { getDb } from "@/lib/db";
import { filsToInput } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata = { title: "Edit gift set" };

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ created?: string; saved?: string }>;

export default async function EditGiftSetPage({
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
  const [bundle] = await db.select().from(bundles).where(eq(bundles.id, id)).limit(1);
  if (!bundle) notFound();

  const [productRows, itemRows] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        priceFils: products.priceFils,
        imageUrl: products.imageUrl,
        isActive: products.isActive,
      })
      .from(products)
      .orderBy(asc(products.sortOrder), asc(products.name)),
    db.select({ productId: bundleItems.productId }).from(bundleItems).where(eq(bundleItems.bundleId, id)),
  ]);

  return (
    <div>
      <AdminHeading title={bundle.name} description="Edit the set, its price and the charms inside." />

      {flags.created ? (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
          Gift set created.
        </p>
      ) : null}
      {flags.saved ? (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">
          Changes saved.
        </p>
      ) : null}

      <div className="mt-7">
        <GiftSetForm
          mode="edit"
          defaults={{
            id: bundle.id,
            name: bundle.name,
            slug: bundle.slug,
            description: bundle.description ?? "",
            price: filsToInput(bundle.priceFils),
            imageUrl: bundle.imageUrl ?? "",
            sortOrder: String(bundle.sortOrder),
            isActive: bundle.isActive,
          }}
          products={productRows}
          selectedIds={itemRows.map((row) => row.productId)}
        />
      </div>
    </div>
  );
}
