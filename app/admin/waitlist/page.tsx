import { count, desc, ilike, or, sql } from "drizzle-orm";
import Link from "next/link";

import { LaunchEmailForm } from "@/app/admin/waitlist/launch-email-form";
import { AdminHeading, Card, EmptyState, Pagination, StatCard } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { waitlist } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Waitlist" };

const PAGE_SIZE = 25;

type SearchParams = Promise<{ q?: string; page?: string }>;

export default async function AdminWaitlistPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 120);
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const db = getDb();
  const pattern = query ? `%${query}%` : null;

  const where = pattern
    ? or(ilike(waitlist.email, pattern), ilike(waitlist.name, pattern), ilike(waitlist.instagram, pattern))
    : undefined;

  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(waitlist)
      .where(where)
      .orderBy(desc(waitlist.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db
      .select({
        total: count(),
        lastSevenDays:
          sql<number>`count(*) filter (where ${waitlist.createdAt} > now() - interval '7 days')`.mapWith(
            Number,
          ),
        emailed:
          sql<number>`count(*) filter (where ${waitlist.emailSentAt} is not null)`.mapWith(Number),
        launchPending:
          sql<number>`count(*) filter (where ${waitlist.launchEmailAt} is null)`.mapWith(Number),
      })
      .from(waitlist)
      .where(where),
  ]);

  const total = totals[0]?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const showingFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(page * PAGE_SIZE, total);
  const launchPending = totals[0]?.launchPending ?? 0;

  function pageHref(nextPage: number) {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (nextPage > 1) search.set("page", String(nextPage));
    const qs = search.toString();
    return qs ? `/admin/waitlist?${qs}` : "/admin/waitlist";
  }

  return (
    <div>
      <AdminHeading
        title="Waitlist"
        description="Everyone waiting for the launch, newest first."
        actions={
          <a
            href="/admin/export"
            className={buttonStyles({
              variant: "primary",
              size: "sm",
              className: total > 0 ? "" : "pointer-events-none opacity-50",
            })}
            aria-disabled={total === 0}
          >
            Export CSV
          </a>
        }
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total signups" value={formatNumber(total)} />
        <StatCard label="Last 7 days" value={formatNumber(totals[0]?.lastSevenDays ?? 0)} />
        <StatCard label="Welcome emails sent" value={formatNumber(totals[0]?.emailed ?? 0)} />
      </div>

      <Card className="mt-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-burgundy">Launch announcement</h2>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-burgundy/60">
              Emails the shop link to everyone still waiting, up to 50 per run. Requires a verified
              sending domain in Resend; until then only your own address receives mail.
            </p>
          </div>
          <LaunchEmailForm pendingCount={launchPending} />
        </div>
      </Card>

      <Card className="mt-5">
        <div className="flex flex-col gap-3 border-b border-burgundy/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <form method="get" action="/admin/waitlist" className="flex w-full gap-2 sm:max-w-md">
            <label htmlFor="waitlist-search" className="sr-only">
              Search the waitlist
            </label>
            <Input
              id="waitlist-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search email, name or Instagram"
              className="py-2.5 text-sm"
            />
            <button
              type="submit"
              className={buttonStyles({ variant: "ghost", size: "sm", className: "shrink-0" })}
            >
              Search
            </button>
          </form>

          <p className="text-[12px] text-burgundy/55">
            {total === 0
              ? "No signups yet"
              : `Showing ${showingFrom}–${showingTo} of ${formatNumber(total)}`}
          </p>
        </div>

        {rows.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-burgundy/10 text-[10px] uppercase tracking-[0.18em] text-burgundy/50">
                  <th scope="col" className="px-5 py-3 font-medium">Email</th>
                  <th scope="col" className="px-5 py-3 font-medium">Name</th>
                  <th scope="col" className="px-5 py-3 font-medium">Instagram</th>
                  <th scope="col" className="px-5 py-3 font-medium">Signed up</th>
                  <th scope="col" className="px-5 py-3 font-medium">Launch email</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-burgundy/5 text-[13px] text-burgundy/80 last:border-0 hover:bg-pink-mist/60"
                  >
                    <td className="px-5 py-3.5 font-medium text-burgundy">{row.email}</td>
                    <td className="px-5 py-3.5">{row.name ?? "—"}</td>
                    <td className="px-5 py-3.5">{row.instagram ? `@${row.instagram}` : "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-burgundy/60">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-burgundy/60">
                      {row.launchEmailAt ? formatDateTime(row.launchEmailAt) : "Not sent"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={query ? "Nothing matches that search" : "No one has joined yet"}
            description={
              query
                ? "Try a different email, name or handle."
                : "Signups from the landing page appear here automatically."
            }
            action={query ? { href: "/admin/waitlist", label: "Clear search" } : undefined}
          />
        )}

        <Pagination page={page} totalPages={totalPages} hrefFor={pageHref} />
      </Card>

      {total > 0 ? (
        <p className="mt-4 text-[12px] text-burgundy/50">
          Export includes every signup: <Link href="/admin/export" className="underline underline-offset-4">download the CSV</Link>.
        </p>
      ) : null}
    </div>
  );
}
