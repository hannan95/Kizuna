"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import {
  createProductAction,
  updateProductAction,
  type ProductFormState,
} from "@/app/admin/products/actions";
import { ImageUploader } from "@/components/admin/image-uploader";
import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

export type ProductDefaults = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  details: string;
  price: string;
  compareAt: string;
  categoryId: string;
  material: string;
  imageUrl: string;
  altText: string;
  stock: string;
  lowStockThreshold: string;
  sku: string;
  sortOrder: string;
  isActive: boolean;
  isFeatured: boolean;
};

export const blankProduct: ProductDefaults = {
  name: "",
  slug: "",
  description: "",
  details: "",
  price: "",
  compareAt: "",
  categoryId: "",
  material: "silver",
  imageUrl: "",
  altText: "",
  stock: "0",
  lowStockThreshold: "5",
  sku: "",
  sortOrder: "0",
  isActive: true,
  isFeatured: false,
};

const materials = [
  { value: "silver", label: "Silver" },
  { value: "rose-gold", label: "Rose gold" },
  { value: "gold", label: "Gold" },
  { value: "enamel", label: "Enamel" },
  { value: "mixed", label: "Mixed" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export function ProductForm({
  mode,
  categories,
  defaults,
}: {
  mode: "create" | "edit";
  categories: { id: string; name: string }[];
  defaults: ProductDefaults;
}) {
  const action = mode === "create" ? createProductAction : updateProductAction;
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(action, {
    status: "idle",
  });
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(defaults.slug));
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      {defaults.id ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.message ? (
        <p
          role="alert"
          className="rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
            <h2 className="font-display text-2xl text-burgundy">The charm</h2>

            <div className="mt-4">
              <FieldLabel htmlFor="product-name">Name</FieldLabel>
              <Input
                id="product-name"
                name="name"
                defaultValue={defaults.name}
                required
                invalid={Boolean(errors.name)}
                onChange={(event) => {
                  if (!slugTouched && mode === "create") setSlug(slugify(event.target.value));
                }}
                placeholder="Puppy Love"
              />
              <FieldError id="product-name-error">{errors.name}</FieldError>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="product-slug">Web address</FieldLabel>
              <div className="flex items-center rounded-2xl border border-burgundy/15 bg-white pl-3 focus-within:ring-4 focus-within:ring-burgundy/10">
                <span className="shrink-0 text-[13px] text-burgundy/40">/shop/</span>
                <input
                  id="product-slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value.toLowerCase());
                  }}
                  required
                  aria-invalid={Boolean(errors.slug) || undefined}
                  className="w-full rounded-2xl bg-transparent px-1 py-3 text-base text-burgundy outline-none placeholder:text-burgundy/35"
                  placeholder="puppy-love"
                />
              </div>
              <FieldError id="product-slug-error">{errors.slug}</FieldError>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-category">Category</FieldLabel>
                <select
                  id="product-category"
                  name="categoryId"
                  defaultValue={defaults.categoryId}
                  className="w-full rounded-2xl border border-burgundy/15 bg-white px-4 py-3 text-base text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="product-material">Finish</FieldLabel>
                <select
                  id="product-material"
                  name="material"
                  defaultValue={defaults.material}
                  className="w-full rounded-2xl border border-burgundy/15 bg-white px-4 py-3 text-base text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
                >
                  {materials.map((material) => (
                    <option key={material.value} value={material.value}>
                      {material.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="product-description">Short description</FieldLabel>
              <textarea
                id="product-description"
                name="description"
                defaultValue={defaults.description}
                rows={3}
                className="w-full rounded-2xl border border-burgundy/15 bg-white px-4 py-3 text-[14px] leading-relaxed text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
                placeholder="A rose-gold plate with a white puppy holding a heart."
              />
              <FieldError id="product-description-error">{errors.description}</FieldError>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="product-details">Details &amp; care</FieldLabel>
              <textarea
                id="product-details"
                name="details"
                defaultValue={defaults.details}
                rows={4}
                className="w-full rounded-2xl border border-burgundy/15 bg-white px-4 py-3 text-[14px] leading-relaxed text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
                placeholder="Stainless steel with enamel. Wipe with a soft cloth."
              />
              <FieldError id="product-details-error">{errors.details}</FieldError>
            </div>
          </section>

          <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
            <h2 className="font-display text-2xl text-burgundy">Photo</h2>
            <p className="mt-1 text-[12px] text-burgundy/55">
              Upload to Vercel Blob, or use a file already in /images.
            </p>
            <div className="mt-4">
              <ImageUploader
                defaultValue={defaults.imageUrl}
                defaultAlt={defaults.altText}
              />
              <FieldError id="product-image-error">{errors.imageUrl}</FieldError>
              <FieldError id="product-alt-error">{errors.altText}</FieldError>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
            <h2 className="font-display text-2xl text-burgundy">Price</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-price">Price (AED)</FieldLabel>
                <Input
                  id="product-price"
                  name="price"
                  inputMode="decimal"
                  defaultValue={defaults.price}
                  required
                  invalid={Boolean(errors.priceFils)}
                  placeholder="49"
                />
                <FieldError id="product-price-error">{errors.priceFils}</FieldError>
              </div>
              <div>
                <FieldLabel htmlFor="product-compare" optional>
                  Compare at
                </FieldLabel>
                <Input
                  id="product-compare"
                  name="compareAt"
                  inputMode="decimal"
                  defaultValue={defaults.compareAt}
                  placeholder="59"
                />
                <FieldError id="product-compare-error">{errors.compareAtFils}</FieldError>
              </div>
            </div>
          </section>

          <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
            <h2 className="font-display text-2xl text-burgundy">Stock</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-stock">In stock</FieldLabel>
                <Input
                  id="product-stock"
                  name="stock"
                  inputMode="numeric"
                  defaultValue={defaults.stock}
                  invalid={Boolean(errors.stock)}
                />
                <FieldError id="product-stock-error">{errors.stock}</FieldError>
              </div>
              <div>
                <FieldLabel htmlFor="product-low">Low stock at</FieldLabel>
                <Input
                  id="product-low"
                  name="lowStockThreshold"
                  inputMode="numeric"
                  defaultValue={defaults.lowStockThreshold}
                  invalid={Boolean(errors.lowStockThreshold)}
                />
                <FieldError id="product-low-error">{errors.lowStockThreshold}</FieldError>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-burgundy/50">
              The storefront marks the charm sold out when stock reaches zero.
            </p>
          </section>

          <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
            <h2 className="font-display text-2xl text-burgundy">Listing</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="product-sku" optional>
                  SKU
                </FieldLabel>
                <Input
                  id="product-sku"
                  name="sku"
                  defaultValue={defaults.sku}
                  placeholder="KZ-CH-014"
                />
                <FieldError id="product-sku-error">{errors.sku}</FieldError>
              </div>
              <div>
                <FieldLabel htmlFor="product-sort">Sort order</FieldLabel>
                <Input
                  id="product-sort"
                  name="sortOrder"
                  inputMode="numeric"
                  defaultValue={defaults.sortOrder}
                />
                <FieldError id="product-sort-error">{errors.sortOrder}</FieldError>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <label className="flex items-center gap-2.5 text-[13px] text-burgundy">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={defaults.isActive}
                  className="h-4 w-4 accent-[#82072b]"
                />
                Show in the shop
              </label>
              <label className="flex items-center gap-2.5 text-[13px] text-burgundy">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={defaults.isFeatured}
                  className="h-4 w-4 accent-[#82072b]"
                />
                Mark as a favourite
              </label>
            </div>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className={cn(buttonStyles({ variant: "primary", size: "md" }), pending ? "opacity-70" : "")}
        >
          {pending ? "Saving…" : mode === "create" ? "Create charm" : "Save changes"}
        </button>
        <Link href="/admin/products" className={buttonStyles({ variant: "ghost", size: "md" })}>
          Back to products
        </Link>
      </div>
    </form>
  );
}
