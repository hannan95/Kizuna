import { asc } from "drizzle-orm";

import { AdminHeading } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { categories } from "@/db/schema";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "New charm" };

export default async function NewProductPage() {
  const categoryRows = await getDb()
    .select({ id: categories.id, name: categories.name, isActive: categories.isActive })
    .from(categories)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return (
    <div>
      <AdminHeading
        title="New charm"
        description="Add a piece to the collection. It appears in the shop as soon as it is saved as active."
      />

      <div className="mt-7">
        <ProductForm
          mode="create"
          categories={categoryRows.filter((category) => category.isActive)}
          defaults={{
            name: "",
            slug: "",
            description: "",
            details: "",
            price: "",
            compareAt: "",
            categoryId: categoryRows[0]?.id ?? "",
            material: "silver",
            imageUrl: "",
            altText: "",
            stock: "0",
            lowStockThreshold: "5",
            sku: "",
            sortOrder: "0",
            isActive: true,
            isFeatured: false,
          }}
        />
      </div>
    </div>
  );
}
