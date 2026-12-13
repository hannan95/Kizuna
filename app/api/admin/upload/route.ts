import { put } from "@vercel/blob";

import { assertAdminApi } from "@/lib/admin";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(request: Request) {
  const unauthorized = await assertAdminApi();
  if (unauthorized) return unauthorized;

  // A new Vercel Blob store connects to the project with OIDC (BLOB_STORE_ID),
  // so the long-lived read-write token is optional. Pass it only when it exists.
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const hasStore = Boolean(process.env.BLOB_STORE_ID);

  if (!token && !hasStore) {
    return Response.json(
      {
        error:
          "Image uploads need a Vercel Blob store. Create one in Vercel and connect it to this project, or paste an image address instead.",
      },
      { status: 503 },
    );
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "No file was sent." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return Response.json({ error: "Use an image under 5 MB." }, { status: 400 });
  }

  if (!ALLOWED.includes(file.type)) {
    return Response.json({ error: "Use a JPEG, PNG, WebP or AVIF image." }, { status: 400 });
  }

  const safeName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-60);

  try {
    const blob = await put(`products/${Date.now()}-${safeName || "charm.webp"}`, file, {
      access: "public",
      ...(token ? { token } : {}),
      addRandomSuffix: true,
    });

    return Response.json({ url: blob.url });
  } catch (error) {
    console.error("[upload] Blob put failed", error);
    return Response.json({ error: "The upload failed. Please try again." }, { status: 500 });
  }
}
