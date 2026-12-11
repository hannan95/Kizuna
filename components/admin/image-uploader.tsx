"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { Input } from "@/components/ui/field";

/**
 * Stores the final image address in a hidden `imageUrl` input.
 * Uploading uses Vercel Blob through /api/admin/upload. Without a Blob token
 * the address field still works, so existing /images files and hosted URLs
 * can be used.
 */
export function ImageUploader({
  name = "imageUrl",
  defaultValue = "",
  defaultAlt = "",
}: {
  name?: string;
  defaultValue?: string;
  defaultAlt?: string;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setMessage(null);

    const body = new FormData();
    body.set("file", file);

    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        setMessage(data.error ?? "The upload failed.");
        return;
      }

      setUrl(data.url);
    } catch {
      setMessage("The upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-pink-mist ring-1 ring-burgundy/10">
          {url ? (
            <Image src={url} alt="Charm preview" fill sizes="112px" className="object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-[10px] uppercase tracking-[0.14em] text-burgundy/40">
              No image
            </span>
          )}
        </div>

        <div className="min-w-[220px] flex-1">
          <label
            htmlFor="product-image-url"
            className="mb-1.5 block text-[13px] font-medium text-burgundy"
          >
            Image address
          </label>
          <Input
            id="product-image-url"
            name={name}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="/images/charm-05.webp or https://…"
            className="py-2.5 text-sm"
          />

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              id="product-image-file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <label
              htmlFor="product-image-file"
              className="cursor-pointer rounded-full border border-burgundy/25 px-3.5 py-1.5 text-[12px] text-burgundy hover:border-burgundy/60"
            >
              {uploading ? "Uploading…" : "Upload a photo"}
            </label>
            {url ? (
              <button
                type="button"
                onClick={() => setUrl("")}
                className="text-[12px] text-burgundy/50 underline decoration-burgundy/20 underline-offset-4 hover:text-burgundy"
              >
                Clear
              </button>
            ) : null}
            <span className="text-[11px] text-burgundy/45">JPEG, PNG, WebP or AVIF, up to 5 MB.</span>
          </div>

          {message ? (
            <p className="mt-2 rounded-xl bg-pink-soft px-3 py-2 text-[12px] leading-snug text-burgundy-deep">
              {message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="product-image-alt" className="mb-1.5 block text-[13px] font-medium text-burgundy">
          Image description{" "}
          <span className="text-[11px] font-normal uppercase tracking-[0.14em] text-burgundy/45">
            Optional
          </span>
        </label>
        <Input
          id="product-image-alt"
          name="altText"
          defaultValue={defaultAlt}
          placeholder="Silver charm with a blue enamel turtle"
          className="py-2.5 text-sm"
        />
      </div>
    </div>
  );
}
