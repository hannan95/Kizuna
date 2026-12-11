import type { Metadata } from "next";

import { VerifyEmailPanel } from "./verify-email-panel";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ token?: string }>;

export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl leading-tight text-burgundy">One last step</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-burgundy/65">
        We are checking the link from your email.
      </p>

      <div className="mt-8">
        <VerifyEmailPanel token={params.token ?? ""} />
      </div>
    </>
  );
}
