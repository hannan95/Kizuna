/** Prices are stored as integer fils (1 AED = 100 fils). */

const formatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: "AED",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPrice(fils: number | null | undefined): string {
  if (fils === null || fils === undefined) return "—";
  return formatter.format(fils / 100);
}

/** "49.00" or "49" typed by an admin → 4900 fils. Returns null when invalid. */
export function parsePriceToFils(value: string | null | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[^\d.]/g, "");
  if (!cleaned) return null;
  const amount = Number.parseFloat(cleaned);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}

export function filsToInput(fils: number | null | undefined): string {
  if (fils === null || fils === undefined) return "";
  return (fils / 100).toFixed(2).replace(/\.00$/, "");
}
