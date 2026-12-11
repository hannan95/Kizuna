"use client";

import { useActionState, useState } from "react";

import { createCategoryAction, type CategoryState } from "@/app/admin/categories/actions";
import { buttonStyles } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/field";
import { safeSlug } from "@/lib/slug";

export function CategoryFormClient({ nextSortOrder }: { nextSortOrder: number }) {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(
    createCategoryAction,
    { status: "idle" },
  );
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <p
          role="status"
          className={
            state.status === "error"
              ? "rounded-2xl bg-pink-soft px-4 py-3 text-[13px] text-burgundy-deep"
              : "rounded-2xl bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900"
          }
        >
          {state.message}
        </p>
      ) : null}

      <div>
        <FieldLabel htmlFor="new-category-name">Name</FieldLabel>
        <Input
          id="new-category-name"
          name="name"
          value={name}
          required
          onChange={(event) => {
            setName(event.target.value);
            if (!slugTouched) setSlug(safeSlug(event.target.value));
          }}
          placeholder="Celestial"
        />
      </div>

      <div>
        <FieldLabel htmlFor="new-category-slug">Web address</FieldLabel>
        <Input
          id="new-category-slug"
          name="slug"
          value={slug}
          required
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value.toLowerCase());
          }}
          placeholder="celestial"
        />
        <FieldError id="new-category-error" />
      </div>

      <div>
        <FieldLabel htmlFor="new-category-description" optional>
          Description
        </FieldLabel>
        <Input
          id="new-category-description"
          name="description"
          placeholder="Stars, moons and night sky charms"
        />
      </div>

      <div>
        <FieldLabel htmlFor="new-category-sort">Sort order</FieldLabel>
        <Input
          id="new-category-sort"
          name="sortOrder"
          type="number"
          min={0}
          defaultValue={nextSortOrder}
          className="max-w-[8rem]"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className={buttonStyles({ variant: "primary", size: "md", className: "w-full" })}
      >
        {pending ? "Adding…" : "Add category"}
      </button>
    </form>
  );
}
