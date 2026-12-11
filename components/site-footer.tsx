import { BrandLogo } from "@/components/brand-logo";
import { brand } from "@/config/brand";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-burgundy/10 bg-pink-soft/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-12">
        <div>
          <BrandLogo size="sm" />
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-burgundy/60">
            {brand.footer.note}
          </p>
        </div>

        <div className="flex flex-col gap-3 text-[13px] text-burgundy/70 sm:items-end">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="underline decoration-burgundy/20 underline-offset-4 transition-colors hover:text-burgundy hover:decoration-burgundy/60"
            >
              Instagram
            </a>
            <a
              href={`mailto:${brand.contactEmail}`}
              className="underline decoration-burgundy/20 underline-offset-4 transition-colors hover:text-burgundy hover:decoration-burgundy/60"
            >
              {brand.contactEmail}
            </a>
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-burgundy/45">
            © {year} {brand.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
