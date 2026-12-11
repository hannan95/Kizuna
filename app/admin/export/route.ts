import { desc } from "drizzle-orm";

import { waitlist } from "@/db/schema";
import { assertAdminApi } from "@/lib/admin";
import { getDb, isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

function csvCell(value: string | null | undefined): string {
  const text = value ?? "";
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function GET() {
  const unauthorized = await assertAdminApi();
  if (unauthorized) return unauthorized;

  if (!isDatabaseConfigured()) {
    return new Response("Database is not configured", { status: 503 });
  }

  try {
    const rows = await getDb().select().from(waitlist).orderBy(desc(waitlist.createdAt));

    const header = ["Email", "Name", "Instagram", "Signed up (UTC)", "Welcome email sent (UTC)"];
    const lines = [
      header.join(","),
      ...rows.map((row) =>
        [
          csvCell(row.email),
          csvCell(row.name),
          csvCell(row.instagram ? `@${row.instagram}` : ""),
          csvCell(row.createdAt.toISOString()),
          csvCell(row.emailSentAt ? row.emailSentAt.toISOString() : ""),
        ].join(","),
      ),
    ];

    const filename = `kizuna-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;

    return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin] CSV export failed", error);
    return new Response("Could not build the CSV export", { status: 500 });
  }
}
