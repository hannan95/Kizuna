import { count, desc, ilike, or } from "drizzle-orm";
import Link from "next/link";

import { AdminHeading, Card, EmptyState, Pagination, StatCard, StatusPill } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { user } from "@/db/schema";
import { getDb } from "@/lib/db";
import { formatDate, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Customers" };

const PAGE_SIZE = 25;

type SearchParams = Promise<{ q?: string; page?: string }>;

export default async function AdminCustomersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 120);
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const db = getDb();
  const pattern = query ? `%${query}%` : null;
  const where = pattern ? or(ilike(user.name, pattern), ilike(user.email, pattern)) : undefined;

  const [rows, totals] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        city: user.city,
        country: user.country,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(where)
      .orderBy(desc(user.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ value: count() }).from(user).where(where),
  ]);

  const total = totals[0]?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const adminCount = rows.filter((row) => row.role === "admin").length;

  function hrefFor(nextPage: number) {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (nextPage > 1) search.set("page", String(nextPage));
    const qs = search.toString();
    return qs ? `/admin/customers?${qs}` : "/admin/customers";
  }

  return (
    <div>
      <AdminHeading
        title="Customers"
        description="Everyone with a Kizuna account. Orders arrive here when checkout opens."
      />

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <StatCard label="Accounts" value={formatNumber(total)} note="All roles" />
        <StatCard label="Admins on this page" value={formatNumber(adminCount)} />
        <StatCard label="Verified emails" value={formatNumber(rows.filter((row) => row.emailVerified).length)} note="On this page" />
      </div>

      <Card className="mt-5">
        <div className="flex flex-col gap-3 border-b border-burgundy/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <form method="get" action="/admin/customers" className="flex w-full gap-2 sm:max-w-md">
            <label htmlFor="customer-search" className="sr-only">
              Search customers
            </label>
            <Input
              id="customer-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search name or email"
              className="py-2.5 text-sm"
            />
            <button type="submit" className={buttonStyles({ variant: "ghost", size: "sm" })}>
              Search
            </button>
          </form>
          <p className="text-[12px] text-burgundy/55">{formatNumber(total)} accounts</p>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title={query ? "No one matches that search" : "No accounts yet"}
            description={
              query
                ? "Try a different name or email address."
                : "Customers appear here as soon as they sign up."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-burgundy/10 text-[10px] uppercase tracking-[0.18em] text-burgundy/50">
                  <th scope="col" className="px-5 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-5 py-3 font-medium">Role</th>
                  <th scope="col" className="px-5 py-3 font-medium">Email</th>
                  <th scope="col" className="px-5 py-3 font-medium">Location</th>
                  <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-burgundy/5 text-[13px] text-burgundy/80 last:border-0 hover:bg-pink-mist/50"
                  >
                    <td className="px-5 py-3.5 font-medium text-burgundy">{row.name}</td>
                    <td className="px-5 py-3.5">
                      {row.role === "admin" ? (
                        <StatusPill tone="warn">Admin</StatusPill>
                      ) : (
                        <StatusPill>Customer</StatusPill>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-burgundy/70">{row.email}</span>
                      {row.emailVerified ? (
                        <span className="ml-2 text-[10px] uppercase tracking-[0.12em] text-emerald-700">
                          Verified
                        </span>
                      ) : (
                        <span className="ml-2 text-[10px] uppercase tracking-[0.12em] text-amber-700">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-burgundy/55">
                      {[row.city, row.country].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-burgundy/55">
                      {formatDate(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      </Card>

      <p className="mt-4 text-[12px] text-burgundy/50">
        Customer details are read-only here. Profile changes are made by the customer on{" "}
        <Link href="/account" className="underline underline-offset-4">
          /account
        </Link>
        .
      </p>
    </div>
  );
}
