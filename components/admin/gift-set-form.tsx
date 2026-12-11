"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";

import {
  createBundleAction,
  updateBundleAction,
  type BundleState,
} from "@/app/admin/gift-sets/actions";
import { ImageUploader } from "@/components/admin/image-uploader";
import { buttonStyles } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { safeSlug } from "@/lib/slug";

export type GiftSetDefaults = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  imageUrl: string;
  sortOrder: string;
  isActive: boolean;
};

export type GiftSetProductOption = {
  id: string;
  name: string;
  priceFils: number;
  imageUrl: string | null;
  isActive: boolean;
};

export function GiftSetForm({
  mode,
  defaults,
  products,
  selectedIds,
}: {
  mode: "create" | "edit";
  defaults: GiftSetDefaults;
  products: GiftSetProductOption[];
  selectedIds: string[];
}) {
  const action = mode === "create" ? createBundleAction : updateBundleAction;
  const [state, formAction, pending] = useActionState<BundleState, FormData>(action, {
    status: "idle",
  });
  const [name, setName] = useState(defaults.name);
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(defaults.slug));
  const [selected, setSelected] = useState<string[]>(selectedIds);

  const selectedProducts = products.filter((product) => selected.includes(product.id));
  const itemsValue = selectedProducts.reduce((sum, product) => sum + product.priceFils, 0);

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {defaults.id ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.message ? (
        <p role="alert" className="rounded-2xl bg-pink-soft px-4 py-3 text-[13px] text-burgundy-deep">
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
          <h2 className="font-display text-2xl text-burgundy">The set</h2>

          <div className="mt-4">
            <FieldLabel htmlFor="bundle-name">Name</FieldLabel>
            <Input
              id="bundle-name"
              name="name"
              value={name}
              required
              onChange={(event) => {
                setName(event.target.value);
                if (!slugTouched) setSlug(safeSlug(event.target.value));
              }}
              placeholder="The Everyday Set"
            />
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="bundle-slug">Web address</FieldLabel>
            <Input
              id="bundle-slug"
              name="slug"
              value={slug}
              required
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(event.target.value.toLowerCase());
              }}
              placeholder="everyday-set"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="bundle-price">Price (AED)</FieldLabel>
              <Input id="bundle-price" name="price" inputMode="decimal" defaultValue={defaults.price} required />
              <p className="mt-1 text-[11px] text-burgundy/45">
                Charms in the set are worth {formatPrice(itemsValue)}.
              </p>
            </div>
            <div>
              <FieldLabel htmlFor="bundle-sort">Sort order</FieldLabel>
              <Input
                id="bundle-sort"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={defaults.sortOrder}
              />
            </div>
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="bundle-description" optional>
              Description
            </FieldLabel>
            <textarea
              id="bundle-description"
              name="description"
              defaultValue={defaults.description}
              rows={3}
              className="w-full rounded-2xl border border-burgundy/15 bg-white px-4 py-3 text-[14px] leading-relaxed text-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
              placeholder="Four charms for the days that look like nothing special."
            />
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="bundle-image">Image address</FieldLabel>
            <ImageUploader name="imageUrl" defaultValue={defaults.imageUrl} />
          </div>

          <label className="mt-4 flex items-center gap-2.5 text-[13px] text-burgundy">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={defaults.isActive}
              className="h-4 w-4 accent-[#82072b]"
            />
            Show in the shop
          </label>
        </section>

        <section className="rounded-charm bg-white p-5 shadow-soft ring-1 ring-white/60 sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl text-burgundy">Charms in the set</h2>
            <p className="text-[12px] text-burgundy/50">{selected.length} picked</p>
          </div>

          <div className="mt-4 grid max-h-[32rem] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {products.map((product) => {
              const isSelected = selected.includes(product.id);
              return (
                <label
                  key={product.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-2xl p-2 ring-1 transition-colors",
                    isSelected ? "bg-pink-soft ring-burgundy/40" : "bg-white ring-burgundy/10",
                  )}
                >
                  <input
                    type="checkbox"
                    name="productIds"
                    value={product.id}
                    checked={isSelected}
                    onChange={() => toggle(product.id)}
                    className="sr-only"
                  />
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-pink-mist">
                    {product.imageUrl ? (
                      <Image src={product.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium text-burgundy">{product.name}</p>
                    <p className="text-[11px] text-burgundy/45">
                      {formatPrice(product.priceFils)}
                      {product.isActive ? "" : " · archived"}
                    </p>
                  </div>
                  <span className={cn("ml-auto text-sm", isSelected ? "text-burgundy" : "text-burgundy/25")}>
                    {isSelected ? "✓" : "+"}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={buttonStyles({ variant: "primary", size: "md" })}>
          {pending ? "Saving…" : mode === "create" ? "Create gift set" : "Save changes"}
        </button>
        <Link href="/admin/gift-sets" className={buttonStyles({ variant: "ghost", size: "md" })}>
          Back to gift sets
        </Link>
      </div>
    </form>
  );
}
