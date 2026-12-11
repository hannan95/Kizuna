import { z } from "zod";

import { productViews } from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/lib/db";

const bodySchema = z.object({
  productId: z.string().uuid(),
  source: z.enum(["shop", "build", "direct"]).default("shop"),
});

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return new Response(null, { status: 204 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return new Response("Bad request", { status: 400 });
  }

  try {
    await getDb().insert(productViews).values(parsed.data);
  } catch (error) {
    // A deleted product or a database blip must not surface to the visitor.
    console.error("[views] could not record a view", error);
  }

  return new Response(null, { status: 204 });
}
