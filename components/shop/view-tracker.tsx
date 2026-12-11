"use client";

import { useEffect } from "react";

/** Records one product view; failures stay silent so the page never breaks. */
export function ViewTracker({ productId, source = "shop" }: { productId: string; source?: string }) {
  useEffect(() => {
    const payload = JSON.stringify({ productId, source });

    void fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  }, [productId, source]);

  return null;
}
