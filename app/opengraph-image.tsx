import { readFileSync } from "node:fs";
import path from "node:path";

import { ImageResponse } from "next/og";

import { brand } from "@/config/brand";

export const alt = "Kizuna — Italian charm bracelets, coming soon";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Inlined at build time so the share card uses the real wordmark. */
function loadWordmark(): string | null {
  try {
    const file = readFileSync(path.join(process.cwd(), "public/images/kizuna-wordmark.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export default function OpengraphImage() {
  const wordmark = loadWordmark();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#ffcee7",
          color: "#82072b",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -160,
            width: 520,
            height: 520,
            borderRadius: 999,
            background: "rgba(255,255,255,0.55)",
            display: "flex",
          }}
        />

        {wordmark ? (
          // eslint-disable-next-line @next/next/no-img-element -- satori requires a plain img
          <img src={wordmark} width={290} height={90} alt="" />
        ) : (
          <div
            style={{
              fontSize: 40,
              letterSpacing: 10,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            {brand.name}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 15,
              letterSpacing: 8,
              textTransform: "uppercase",
              opacity: 0.6,
              display: "flex",
            }}
          >
            {brand.comingSoonLabel}
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 68,
              lineHeight: 1.06,
              maxWidth: 900,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Charms for the bonds</span>
            <span>that stay with you.</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 19,
            opacity: 0.68,
          }}
        >
          <span>Italian charm bracelets · Silver &amp; rose gold</span>
          <span>Join the waitlist</span>
        </div>
      </div>
    ),
    size,
  );
}
