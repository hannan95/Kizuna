import { Reveal } from "@/components/reveal";
import { Sparkle } from "@/components/sparkle";
import { buttonStyles } from "@/components/ui/button";
import { brand } from "@/config/brand";

export function InstagramBand() {
  const { eyebrow, heading, body, cta } = brand.instagram;

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-burgundy px-7 py-12 text-center shadow-lift sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                "radial-gradient(45% 60% at 15% 0%, rgba(255,206,231,0.25), transparent 65%), radial-gradient(40% 55% at 88% 100%, rgba(255,206,231,0.18), transparent 65%)",
            }}
          />
          <Sparkle className="twinkle mx-auto h-6 w-6 text-pink/70" />

          <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.34em] text-pink/70">
            {eyebrow}
          </p>
          <h2 className="mx-auto mt-4 max-w-lg font-display text-[clamp(1.9rem,4.2vw,2.9rem)] leading-[1.12] text-white">
            {heading}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-pink/85">{body}</p>

          <a
            href={brand.instagramUrl}
            target="_blank"
            rel="noreferrer noopener"
            className={buttonStyles({
              variant: "secondary",
              size: "md",
              className: "mt-7 text-burgundy hover:bg-pink-soft",
            })}
          >
            {cta}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
