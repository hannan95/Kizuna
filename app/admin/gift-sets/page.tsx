import { asc, count, eq } from "drizzle-orm";
import Image from "next/image";
import Link from "next/link";

import { toggleBundleAction } from "@/app/admin/gift-sets/actions";
import { AdminHeading, Card, EmptyState, StatusPill } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { bundleItems, bundles } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/money";

export const dynamic = "force-dynamic";

export const metadata = { title: "Gift sets" };

export default async function AdminGiftSetsPage() {
  const rows = await getDb()
    .select({
      id: bundles.id,
      name: bundles.name,
      slug: bundles.slug,
      priceFils: bundles.priceFils,
      imageUrl: bundles.imageUrl,
      isActive: bundles.isActive,
      sortOrder: bundles.sortOrder,
      itemCount: count(bundleItems.id),
    })
    .from(bundles)
    .leftJoin(bundleItems, eq(bundleItems.bundleId, bundles.id))
    .groupBy(bundles.id)
    .orderBy(asc(bundles.sortOrder), asc(bundles.name));

  return (
    <div>
      <AdminHeading
        title="Gift sets"
        description="Curated bundles sold at one price. They appear in the gift sets row on the shop page."
        actions={
          <Link href="/admin/gift-sets/new" className={buttonStyles({ variant: "primary", size: "sm" })}>
            New gift set
          </Link>
        }
      />

      {rows.length === 0 ? (
        <Card className="mt-7">
          <EmptyState
            title="No gift sets yet"
            description="Create a set from three or four charms to give people an easy place to start."
            action={{ href: "/admin/gift-sets/new", label: "Create a gift set" }}
          />
        </Card>
      ) : (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <Card key={row.id} className="overflow-hidden">
              <div className="relative aspect-[5/4] bg-pink-mist">
                {row.imageUrl ? (
                  <Image
                    src={row.imageUrl}
                    alt={row.name}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-2xl leading-tight text-burgundy">{row.name}</h2>
                  {row.isActive ? <StatusPill tone="good">Live</StatusPill> : <StatusPill>Hidden</StatusPill>}
                </div>
                <p className="mt-1 text-[13px] text-burgundy/60">
                  {formatPrice(row.priceFils)} · {Number(row.itemCount)}{" "}
                  {Number(row.itemCount) === 1 ? "charm" : "charms"}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <Link
                    href={`/admin/gift-sets/${row.id}`}
                    className={buttonStyles({ variant: "ghost", size: "sm" })}
                  >
                    Edit
                  </Link>
                  <form action={toggleBundleAction}>
                    <input type="hidden" name="bundleId" value={row.id} />
                    <input type="hidden" name="active" value={row.isActive ? "false" : "true"} />
                    <button className="text-[11px] uppercase tracking-[0.12em] text-burgundy/50 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy">
                      {row.isActive ? "Hide" : "Publish"}
                    </button>
                  </form>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
