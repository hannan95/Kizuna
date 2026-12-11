import { asc, eq, sql } from "drizzle-orm";

import { CategoryFormClient } from "@/app/admin/categories/category-form-client";
import { deleteCategoryAction, updateCategoryAction } from "@/app/admin/categories/actions";
import { AdminHeading, Card, StatusPill } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { categories, products } from "@/db/schema";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const rows = await getDb()
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      sortOrder: categories.sortOrder,
      isActive: categories.isActive,
      productCount: sql<number>`count(${products.id})`.mapWith(Number),
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return (
    <div>
      <AdminHeading
        title="Categories"
        description="The filter groups in the shop and the bracelet builder. Empty categories stay hidden on the storefront."
      />

      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-2xl text-burgundy">Add a category</h2>
          <div className="mt-4">
            <CategoryFormClient nextSortOrder={rows.length} />
          </div>
        </Card>

        <Card>
          <div className="border-b border-burgundy/10 px-5 py-4">
            <h2 className="font-display text-2xl text-burgundy">All categories</h2>
          </div>

          {rows.length === 0 ? (
            <p className="px-5 py-8 text-[13px] text-burgundy/55">No categories yet.</p>
          ) : (
            <ul className="divide-y divide-burgundy/5">
              {rows.map((row) => (
                <li key={row.id} className="px-5 py-4">
                  <form action={updateCategoryAction} className="grid gap-2 sm:grid-cols-[1.4fr_1fr_5rem]">
                    <input type="hidden" name="categoryId" value={row.id} />
                    <div>
                      <label htmlFor={`cat-name-${row.id}`} className="sr-only">
                        Name
                      </label>
                      <Input
                        id={`cat-name-${row.id}`}
                        name="name"
                        defaultValue={row.name}
                        className="py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`cat-slug-${row.id}`} className="sr-only">
                        Web address
                      </label>
                      <Input
                        id={`cat-slug-${row.id}`}
                        name="slug"
                        defaultValue={row.slug}
                        className="py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor={`cat-sort-${row.id}`} className="sr-only">
                        Sort order
                      </label>
                      <Input
                        id={`cat-sort-${row.id}`}
                        name="sortOrder"
                        type="number"
                        min={0}
                        defaultValue={row.sortOrder}
                        className="py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor={`cat-desc-${row.id}`} className="sr-only">
                        Description
                      </label>
                      <Input
                        id={`cat-desc-${row.id}`}
                        name="description"
                        defaultValue={row.description ?? ""}
                        placeholder="Optional description"
                        className="py-2 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:col-span-3">
                      <label className="flex items-center gap-2 text-[12px] text-burgundy">
                        <input
                          type="checkbox"
                          name="isActive"
                          defaultChecked={row.isActive}
                          className="h-4 w-4 accent-[#82072b]"
                        />
                        Active
                      </label>

                      <StatusPill>{row.productCount} charms</StatusPill>

                      <button type="submit" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                        Save
                      </button>

                      {row.productCount === 0 ? (
                        <button
                          type="submit"
                          formAction={deleteCategoryAction}
                          className="text-[11px] text-burgundy/45 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy"
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
