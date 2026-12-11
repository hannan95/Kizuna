import { Resend } from "resend";

import { brand } from "@/config/brand";

const BURGUNDY = "#82072b";
const PINK = "#ffcee7";

type BaseArgs = {
  to: string;
  name?: string | null;
};

type LinkArgs = BaseArgs & { url: string };

function firstName(name?: string | null) {
  const trimmed = name?.trim();
  if (!trimmed) return null;
  return trimmed.split(/\s+/)[0];
}

function greeting(name?: string | null) {
  const first = firstName(name);
  return first ? `Hi ${first},` : "Hi there,";
}

type LayoutArgs = {
  title: string;
  intro: string;
  body: string[];
  cta?: { label: string; url: string };
  footnote?: string;
};

function layout({ title, intro, body, cta, footnote }: LayoutArgs) {
  const paragraphs = [intro, ...body]
    .map(
      (text) =>
        `<p style="margin:0 0 14px;color:${BURGUNDY};font-size:15px;line-height:1.65;">${text}</p>`,
    )
    .join("");

  const button = cta
    ? `<tr>
        <td align="center" style="padding:18px 36px 8px;">
          <a href="${cta.url}" style="display:inline-block;background:${BURGUNDY};color:#ffffff;text-decoration:none;font-size:14px;letter-spacing:.3px;padding:14px 26px;border-radius:999px;">${cta.label}</a>
        </td>
      </tr>`
    : "";

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:${PINK};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PINK};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:28px;overflow:hidden;">
            <tr>
              <td style="padding:36px 36px 8px 36px;text-align:center;">
                <div style="font-size:12px;letter-spacing:4px;text-transform:uppercase;color:${BURGUNDY};opacity:.6;">Kizuna</div>
                <h1 style="margin:18px 0 0;font-size:26px;line-height:1.25;color:${BURGUNDY};font-weight:600;">${title}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 36px 0;">${paragraphs}</td>
            </tr>
            ${button}
            <tr>
              <td style="padding:24px 36px 32px;text-align:center;color:${BURGUNDY};font-size:12px;line-height:1.6;opacity:.65;">
                Kizuna — ${brand.footer.note}<br />
                ${footnote ?? `You received this email because you have an account at ${brand.siteUrl}.`}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

type SendArgs = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Printed to the server log when mail cannot be delivered (no domain key). */
  devUrl?: string;
};

/**
 * Sends one mail through Resend.
 * Never throws: a mail failure must not fail a signup or a password reset.
 */
async function deliver({ to, subject, html, text, devUrl }: SendArgs): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info("[email] RESEND_API_KEY is not set — skipping send.");
    if (devUrl) console.info(`[email] link for ${to}: ${devUrl}`);
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM ?? "Kizuna <hello@kizuna.example>",
      to,
      subject,
      html,
      text,
    });

    if (error) {
      console.error("[email] Resend returned an error:", error.message);
      if (devUrl) console.info(`[email] link for ${to}: ${devUrl}`);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[email] send failed:", error);
    if (devUrl) console.info(`[email] link for ${to}: ${devUrl}`);
    return false;
  }
}

/** Sends the branded waitlist welcome email. */
export async function sendWelcomeEmail({ to, name }: BaseArgs): Promise<boolean> {
  const greetingLine = greeting(name);

  const html = layout({
    title: "You're on the list",
    intro: greetingLine,
    body: [
      "Thank you for joining the Kizuna waitlist. We're putting the finishing touches on our first collection of Italian charm bracelets — modular links designed to be collected one memory at a time.",
      "You'll be the first to hear when the store opens, along with a launch code for your first order.",
      "Until then, we're sharing the making of it on Instagram.",
    ],
    cta: { label: `Follow ${brand.instagramHandle}`, url: brand.instagramUrl },
    footnote: `You received this email because you joined the waitlist at ${brand.siteUrl}.`,
  });

  const text = [
    greetingLine,
    "",
    "Thank you for joining the Kizuna waitlist. We're putting the finishing touches on our",
    "first collection of Italian charm bracelets — modular links designed to be collected",
    "one memory at a time.",
    "",
    "You'll be the first to hear when the store opens, along with a launch code for your",
    "first order.",
    "",
    `Follow us on Instagram: ${brand.instagramUrl}`,
    "",
    `Kizuna — ${brand.footer.note}`,
  ].join("\n");

  return deliver({ to, subject: "You're on the Kizuna list 💌", html, text });
}

/** Launch announcement for the waitlist. */
export async function sendLaunchEmail({ to, name }: BaseArgs): Promise<boolean> {
  const html = layout({
    title: "The doors are open",
    intro: greeting(name),
    body: [
      "Kizuna is open. The first collection of Italian charm bracelets is live, and you are on the list that gets in first.",
      "Silver, rose gold and enamel charms, all made to click into the same bracelet. Six charms unlock a free bracelet base.",
      "Start with one link, or build the whole thing.",
    ],
    cta: { label: "Shop the collection", url: `${brand.siteUrl}/shop` },
    footnote: `You received this email because you joined the waitlist at ${brand.siteUrl}.`,
  });

  const text = [
    greeting(name),
    "",
    "Kizuna is open. The first collection of Italian charm bracelets is live.",
    "Silver, rose gold and enamel charms, all made to click into the same bracelet.",
    "Six charms unlock a free bracelet base.",
    "",
    `Shop the collection: ${brand.siteUrl}/shop`,
    "",
    `Kizuna — ${brand.footer.note}`,
  ].join("\n");

  return deliver({ to, subject: "Kizuna is open — come and see", html, text });
}

/** Confirms a new account's email address. */
export async function sendVerificationEmail({ to, name, url }: LinkArgs): Promise<boolean> {
  const html = layout({
    title: "Confirm your email",
    intro: greeting(name),
    body: [
      "Welcome to Kizuna. One quick step: confirm this email address so we can keep your account safe.",
      "This link works for one hour.",
    ],
    cta: { label: "Confirm my email", url },
    footnote: "If you did not create a Kizuna account, you can ignore this email.",
  });

  const text = [
    greeting(name),
    "",
    "Welcome to Kizuna. Confirm your email address with this link:",
    url,
    "",
    "This link works for one hour.",
    "",
    "If you did not create a Kizuna account, you can ignore this email.",
  ].join("\n");

  return deliver({ to, subject: "Confirm your Kizuna email", html, text, devUrl: url });
}

/** Password reset link. */
export async function sendPasswordResetEmail({ to, name, url }: LinkArgs): Promise<boolean> {
  const html = layout({
    title: "Reset your password",
    intro: greeting(name),
    body: [
      "Someone asked to reset the password for your Kizuna account. Choose a new one with the button below.",
      "This link works for one hour. If this was not you, you can ignore this email — your password stays the same.",
    ],
    cta: { label: "Choose a new password", url },
    footnote: "For your security, this link can only be used once.",
  });

  const text = [
    greeting(name),
    "",
    "Reset your Kizuna password here:",
    url,
    "",
    "This link works for one hour. If this was not you, ignore this email.",
  ].join("\n");

  return deliver({ to, subject: "Reset your Kizuna password", html, text, devUrl: url });
}
