import { asc, eq } from "drizzle-orm";
import type { MetadataRoute } from "next";

import { products } from "@/db/schema";
import { brand } from "@/config/brand";
import { getDb, isDatabaseConfigured } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: brand.siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${brand.siteUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${brand.siteUrl}/build`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  if (!isDatabaseConfigured()) return staticRoutes;

  try {
    const rows = await getDb()
      .select({ slug: products.slug, updatedAt: products.updatedAt })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.updatedAt));

    return [
      ...staticRoutes,
      ...rows.map((row) => ({
        url: `${brand.siteUrl}/shop/${row.slug}`,
        lastModified: row.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
