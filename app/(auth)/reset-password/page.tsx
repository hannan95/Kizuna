import type { Metadata } from "next";

import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ token?: string; error?: string }>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl leading-tight text-burgundy">Choose a new password</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-burgundy/65">
        Pick something you have not used before. Eight characters or more.
      </p>

      {params.error ? (
        <p className="mt-4 rounded-2xl bg-pink-soft px-4 py-3 text-[13px] leading-snug text-burgundy-deep">
          That link is no longer valid. Ask for a new one below.
        </p>
      ) : null}

      <div className="mt-6">
        <ResetPasswordForm token={params.token ?? ""} />
      </div>
    </>
  );
}
