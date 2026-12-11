import { asc, eq } from "drizzle-orm";

import { AdminHeading } from "@/components/admin/ui";
import { GiftSetForm } from "@/components/admin/gift-set-form";
import { products } from "@/db/schema";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "New gift set" };

export default async function NewGiftSetPage() {
  const productRows = await getDb()
    .select({
      id: products.id,
      name: products.name,
      priceFils: products.priceFils,
      imageUrl: products.imageUrl,
      isActive: products.isActive,
    })
    .from(products)
    .where(eq(products.isActive, true))
    .orderBy(asc(products.sortOrder), asc(products.name));

  return (
    <div>
      <AdminHeading
        title="New gift set"
        description="Give it a name and a price, then pick the charms inside."
      />
      <div className="mt-7">
        <GiftSetForm
          mode="create"
          defaults={{
            name: "",
            slug: "",
            description: "",
            price: "",
            imageUrl: "",
            sortOrder: "0",
            isActive: true,
          }}
          products={productRows}
          selectedIds={[]}
        />
      </div>
    </div>
  );
}
